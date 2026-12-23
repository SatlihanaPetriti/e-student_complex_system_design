import { IsNull } from 'typeorm';
import { IssuedDocumentEntity } from '../src/documents/Entity/issued-document.entity.js';
import { OutboxEntity } from '../src/events/Entity/outbox.entity.js';
import { DomainEvent, EventType } from '../src/events/event-types.js';
import { DocumentType } from '../src/requests/Entity/document-request.entity.js';
import { ChaosBroker } from './helpers/chaos-broker.js';
import { createTestApp, TestApp } from './helpers/test-app.js';

const SEEDS = Number(process.env.CHAOS_SEEDS ?? 200);

// Kalon nga outbox-i ne broker cdo event qe s'eshte derguar ende.
// Ne vend te relay-it real: brokeri vete vendos dyfishimet dhe vonesat.
const drainOutbox = async (app: TestApp, broker: ChaosBroker): Promise<void> => {
    const repository = app.dataSource.getRepository(OutboxEntity);
    const rows = await repository.find({ where: { published_at: IsNull() }, order: { id: 'ASC' } });
    for (const row of rows) {
        broker.publish({ event_id: row.event_id, type: row.type as EventType, payload: row.payload } as DomainEvent);
        await repository.update(row.id, { published_at: new Date() });
    }
};

// Skenari: 3 kerkesa te miratuara, 1 e refuzuar nga sekretaria, 1 e refuzuar per detyrime.
const prepareScenario = async (app: TestApp): Promise<string[]> => {
    const { arta, blerim, klea, sec1, sec2 } = app.users;
    const create = async (student: typeof arta, type: DocumentType, key: string) =>
        (await app.requests.create(student, { document_type: type }, key)).request;

    const r1 = await create(arta, DocumentType.TRANSCRIPT, 'chaos-key-0001');
    const r2 = await create(arta, DocumentType.STUDENT_CERTIFICATE, 'chaos-key-0002');
    const r3 = await create(klea, DocumentType.TRANSCRIPT, 'chaos-key-0003');
    const r4 = await create(klea, DocumentType.STUDENT_CERTIFICATE, 'chaos-key-0004');
    await create(blerim, DocumentType.TRANSCRIPT, 'chaos-key-0005'); // refuzohet per detyrime

    await app.requests.approve(r1.id, r1.version, sec1);
    await app.requests.approve(r2.id, r2.version, sec2);
    await app.requests.approve(r3.id, r3.version, sec1);
    await app.requests.reject(r4.id, r4.version, 'Te dhena te paplota', sec2);
    return [r1.id, r2.id, r3.id];
};

describe(`chaos: ${SEEDS} seeded runs with duplicated, delayed and reordered events`, () => {
    it('always ends with one document per approved request and one email per event', async () => {
        for (let seed = 0; seed < SEEDS; seed++) {
            const app = await createTestApp();
            try {
                const approvedIds = await prepareScenario(app);
                const broker = new ChaosBroker(seed);
                await drainOutbox(app, broker);
                await broker.run(
                    (event) => app.eventBus.dispatch(event),
                    () => drainOutbox(app, broker),
                );

                const documents = await app.dataSource.getRepository(IssuedDocumentEntity).find();
                const context = `seed ${seed} (${broker.delivered} deliveries)`;
                expect(documents.map((d) => d.request_id).sort(), context).toEqual([...approvedIds].sort());

                // 3 "dokumenti gati" + 2 refuzime, asnje dyfish.
                const emails = app.email.sent.map((m) => `${m.to}|${m.subject}|${m.html}`);
                expect(emails, context).toHaveLength(5);
                expect(new Set(emails).size, context).toBe(5);
            } finally {
                await app.dataSource.destroy();
            }
        }
    }, 120_000);
});
