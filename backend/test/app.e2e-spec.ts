import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { OutboxRelayService } from '../src/events/outbox-relay.service.js';

// E2E mbi HTTP me databaze SQLite ne memorie dhe perdoruesit testues (seed).
process.env.DB_TYPE = 'better-sqlite3';
process.env.OUTBOX_RELAY_ENABLED = 'false';
process.env.SEED_DEMO_DATA = 'true';
process.env.FINANCE_TIMEOUT_MS = '5000';

describe('e-Studenti API (e2e)', () => {
    let app: INestApplication<App>;

    const login = async (email: string): Promise<string[]> => {
        const res = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email, password: 'test123' })
            .expect(200);
        expect(res.body.password).toBeUndefined();
        return res.get('Set-Cookie') as string[];
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
        app = moduleFixture.createNestApplication();
        app.use(cookieParser());
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it('GET / returns the health status', () => {
        return request(app.getHttpServer())
            .get('/')
            .expect(200)
            .expect({ status: 'ok', service: 'e-studenti-backend' });
    });

    it('refuses wrong credentials and requests without login', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: 'arta@student.edu.al', password: 'gabim' })
            .expect(401);
        await request(app.getHttpServer()).get('/requests/mine').expect(401);
    });

    it('runs the whole flow: apply, approve, document, PDF, verify', async () => {
        const student = await login('arta@student.edu.al');
        const secretary = await login('sekretaria1@uni.edu.al');
        const server = app.getHttpServer();

        await request(server).get('/auth/checkUser').set('Cookie', student).expect(200);

        // Pa Idempotency-Key -> 400
        await request(server)
            .post('/requests')
            .set('Cookie', student)
            .send({ document_type: 'transcript' })
            .expect(400);

        const created = await request(server)
            .post('/requests')
            .set('Cookie', student)
            .set('Idempotency-Key', 'e2e-key-000001')
            .send({ document_type: 'transcript' })
            .expect(201);
        expect(created.body.status).toBe('IN_PREPARATION');

        // E njejta kerkese perseri -> 200, e njejta kerkese
        const replay = await request(server)
            .post('/requests')
            .set('Cookie', student)
            .set('Idempotency-Key', 'e2e-key-000001')
            .send({ document_type: 'transcript' })
            .expect(200);
        expect(replay.body.id).toBe(created.body.id);
        expect(replay.body.replayed).toBe(true);

        // Studenti nuk mund te miratoje; sekretaria sheh kerkesen
        await request(server)
            .post(`/requests/${created.body.id}/approve`)
            .set('Cookie', student)
            .send({ version: 1 })
            .expect(403);
        const list = await request(server).get('/requests?status=IN_PREPARATION').set('Cookie', secretary).expect(200);
        expect(list.body[0].student.name).toBe('Arta');

        await request(server)
            .post(`/requests/${created.body.id}/approve`)
            .set('Cookie', secretary)
            .send({ version: 1 })
            .expect(201);
        await request(server)
            .post(`/requests/${created.body.id}/reject`)
            .set('Cookie', secretary)
            .send({ version: 1, reason: 'x' })
            .expect(409);

        const relay = app.get(OutboxRelayService);
        await relay.relayOnce();
        await relay.relayOnce();

        const documents = await request(server).get('/documents/mine').set('Cookie', student).expect(200);
        expect(documents.body).toHaveLength(1);

        const pdf = await request(server)
            .get(`/documents/${documents.body[0].id}/pdf`)
            .set('Cookie', student)
            .expect(200);
        expect(pdf.headers['content-type']).toBe('application/pdf');
        expect(Number(pdf.headers['content-length'])).toBeGreaterThan(1000);

        const valid = await request(server).get(`/verify/${documents.body[0].code}`).expect(200);
        expect(valid.body.valid).toBe(true);
        const invalid = await request(server).get('/verify/UNI-2026-XXXXXX').expect(200);
        expect(invalid.body.valid).toBe(false);

        const report = await request(server).get('/reconciliation').set('Cookie', secretary).expect(200);
        expect(report.body.outbox_pending).toBe(0);
    });

    it('rejects the student with debts automatically', async () => {
        const blerim = await login('blerim@student.edu.al');
        const res = await request(app.getHttpServer())
            .post('/requests')
            .set('Cookie', blerim)
            .set('Idempotency-Key', 'e2e-key-000002')
            .send({ document_type: 'student_certificate' })
            .expect(201);
        expect(res.body.status).toBe('REJECTED');
    });
});
