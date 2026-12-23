import { HttpException } from '@nestjs/common';
import { MAX_ATTEMPTS } from '../src/events/outbox-relay.service.js';
import { OutboxEntity } from '../src/events/Entity/outbox.entity.js';
import { EventType } from '../src/events/event-types.js';
import { IssuedDocumentEntity } from '../src/documents/Entity/issued-document.entity.js';
import { DocumentRequestEntity, DocumentType, RequestStatus } from '../src/requests/Entity/document-request.entity.js';
import { createTestApp, TestApp } from './helpers/test-app.js';

const statusOf = async (promise: Promise<unknown>): Promise<number> => {
    try {
        await promise;
        return 200;
    } catch (error) {
        if (error instanceof HttpException) return error.getStatus();
        throw error;
    }
};

const far = () => new Date(Date.now() + 24 * 3600 * 1000);

describe('document request flow', () => {
    let app: TestApp;

    beforeEach(async () => {
        app = await createTestApp();
    });

    afterEach(async () => {
        await app.dataSource.destroy();
    });

    it('creates an IN_PREPARATION request for a student without debts', async () => {
        const { request, replayed } = await app.requests.create(
            app.users.arta,
            { document_type: DocumentType.TRANSCRIPT },
            'key-arta-0001',
        );
        expect(replayed).toBe(false);
        expect(request.status).toBe(RequestStatus.IN_PREPARATION);
        expect(request.version).toBe(1);
        expect(await app.dataSource.getRepository(OutboxEntity).count()).toBe(0);
    });

    it('returns the same request when the same Idempotency-Key is sent twice', async () => {
        const dto = { document_type: DocumentType.STUDENT_CERTIFICATE };
        const first = await app.requests.create(app.users.arta, dto, 'double-click-1');
        const second = await app.requests.create(app.users.arta, dto, 'double-click-1');
        expect(second.request.id).toBe(first.request.id);
        expect(second.replayed).toBe(true);
        expect(await app.dataSource.getRepository(DocumentRequestEntity).count()).toBe(1);
    });

    it('refuses an Idempotency-Key already used by another student', async () => {
        const dto = { document_type: DocumentType.TRANSCRIPT };
        await app.requests.create(app.users.arta, dto, 'shared-key-01');
        expect(await statusOf(app.requests.create(app.users.klea, dto, 'shared-key-01'))).toBe(409);
    });

    it('rejects a student with debts and records a RequestRejected event in the same transaction', async () => {
        const { request } = await app.requests.create(
            app.users.blerim,
            { document_type: DocumentType.TRANSCRIPT },
            'key-blerim-01',
        );
        expect(request.status).toBe(RequestStatus.REJECTED);
        const events = await app.dataSource.getRepository(OutboxEntity).find();
        expect(events.map((e) => e.type)).toEqual([EventType.REQUEST_REJECTED]);
    });

    it('does not wait forever when the finance check is slow (timeout)', async () => {
        await app.dataSource.destroy();
        app = await createTestApp({ FINANCE_DELAY_MS: '300', FINANCE_TIMEOUT_MS: '50' });
        const started = Date.now();
        const { request } = await app.requests.create(
            app.users.blerim,
            { document_type: DocumentType.TRANSCRIPT },
            'key-timeout-1',
        );
        expect(Date.now() - started).toBeLessThan(250);
        expect(request.status).toBe(RequestStatus.IN_PREPARATION);
        expect(request.needs_manual_check).toBe(true);
    });

    it('lets only one of two secretaries change the same request (version check)', async () => {
        const { request } = await app.requests.create(
            app.users.arta,
            { document_type: DocumentType.TRANSCRIPT },
            'key-race-0001',
        );
        // Te dyja sekretaret hapen kerkesen me version 1. SQLite ne teste ka nje lidhje te vetme,
        // ndaj veprimet ekzekutohen njera pas tjetres; ne MySQL garancine e jep UPDATE ... WHERE version.
        const seenVersion = request.version;
        await app.requests.approve(request.id, seenVersion, app.users.sec1);
        expect(await statusOf(app.requests.reject(request.id, seenVersion, 'Gabim', app.users.sec2))).toBe(409);

        const final = await app.dataSource.getRepository(DocumentRequestEntity).findOneByOrFail({ id: request.id });
        expect(final.status).toBe(RequestStatus.READY);
        expect(final.version).toBe(2);
        expect(await app.dataSource.getRepository(OutboxEntity).count()).toBe(1);
    });

    it('refuses a stale version and a change to a final request', async () => {
        const { request } = await app.requests.create(
            app.users.arta,
            { document_type: DocumentType.TRANSCRIPT },
            'key-stale-001',
        );
        expect(await statusOf(app.requests.approve(request.id, 0, app.users.sec1))).toBe(409);
        await app.requests.approve(request.id, 1, app.users.sec1);
        expect(await statusOf(app.requests.reject(request.id, 2, 'Vone', app.users.sec2))).toBe(409);
    });

    it('issues one document and one email after approval, and verifies the code', async () => {
        const { request } = await app.requests.create(
            app.users.arta,
            { document_type: DocumentType.TRANSCRIPT },
            'key-happy-001',
        );
        await app.requests.approve(request.id, request.version, app.users.sec1);

        await app.relay.relayOnce(); // RequestApproved -> documents
        await app.relay.relayOnce(); // DocumentIssued -> email

        const documents = await app.dataSource.getRepository(IssuedDocumentEntity).find();
        expect(documents).toHaveLength(1);
        expect(documents[0].code).toMatch(/^UNI-\d{4}-[A-Z2-9]{6}$/);
        expect(app.email.sent).toHaveLength(1);
        expect(app.email.sent[0].to).toBe(app.users.arta.email);

        expect((await app.documents.verify(documents[0].code.toLowerCase())).valid).toBe(true);
        expect((await app.documents.verify('UNI-2026-XXXXXX')).valid).toBe(false);
        expect((await app.reconciliation.report(far())).ready_without_document).toEqual([]);
    });

    it('retries a failing email with backoff and sends it to dead-letter after the maximum attempts', async () => {
        await app.requests.create(app.users.blerim, { document_type: DocumentType.TRANSCRIPT }, 'key-dead-0001');
        app.email.failing = true;
        // Cdo kalim behet nje ore me vone, pra pas afatit te backoff-it.
        for (let i = 1; i <= MAX_ATTEMPTS; i++) {
            await app.relay.relayOnce(new Date(Date.now() + i * 3600 * 1000));
        }
        const [event] = await app.dataSource.getRepository(OutboxEntity).find();
        expect(event.attempts).toBe(MAX_ATTEMPTS);
        expect(event.dead_at).not.toBeNull();
        expect(app.email.sent).toHaveLength(0);

        const report = await app.reconciliation.report(far());
        expect(report.outbox_dead).toBe(1);
    });

    it('delivers the email on a later attempt once the email service recovers', async () => {
        await app.requests.create(app.users.blerim, { document_type: DocumentType.TRANSCRIPT }, 'key-recover-1');
        app.email.failing = true;
        await app.relay.relayOnce();
        app.email.failing = false;
        expect(await app.relay.relayOnce()).toBe(0); // ende ne pritje (backoff)
        expect(await app.relay.relayOnce(far())).toBe(1);
        expect(app.email.sent).toHaveLength(1);
    });

    it('reports a READY request that has no document (drift)', async () => {
        const { request } = await app.requests.create(
            app.users.arta,
            { document_type: DocumentType.TRANSCRIPT },
            'key-drift-001',
        );
        await app.requests.approve(request.id, request.version, app.users.sec1);
        // Relay-i nuk ka kaluar: dokumenti mungon.
        expect((await app.reconciliation.report(far())).ready_without_document).toEqual([request.id]);
    });
});
