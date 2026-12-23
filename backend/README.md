# e-Studenti — Backend

Backend-i i e-Studenti: studenti aplikon online për vërtetim studenti ose listë notash, sekretaria e miraton, studenti merr email dhe shkarkon PDF me kod QR që verifikon dokumentin.

**Teknologjitë:** NestJS 12, TypeScript, MySQL (TypeORM), JWT në cookie, Nodemailer, pdfkit, qrcode, Vitest.

## Nisja

1. Krijo databazën në MySQL:
   ```sql
   CREATE DATABASE e_studenti;
   ```
2. Kopjo `.env.example` si `.env` dhe plotëso `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`.
3. Instalo dhe nis:
   ```bash
   npm install
   npm run start:dev
   ```

Me `DB_SYNCHRONIZE=true`, tabelat krijohen vetë. Në nisjen e parë krijohen edhe përdoruesit testues.

## Përdoruesit testues

Fjalëkalimi për të gjithë: `test123`

| Email | Roli | Shënim |
| --- | --- | --- |
| arta@student.edu.al | student | pa detyrime |
| blerim@student.edu.al | student | **me detyrime**: refuzohet automatikisht |
| klea@student.edu.al | student | pa detyrime |
| sekretaria1@uni.edu.al | secretary | |
| sekretaria2@uni.edu.al | secretary | |

## API

| Metoda | Adresa | Kush | Përshkrimi |
| --- | --- | --- | --- |
| POST | `/auth/login` | të gjithë | `{ email, password }`; vendos cookie `jwt` |
| POST | `/auth/logout` | të gjithë | fshin cookie-n |
| GET | `/auth/checkUser` | i loguar | përdoruesi aktual |
| POST | `/requests` | student | `{ document_type }` + header `Idempotency-Key`; 201 e re, 200 e përsëritur |
| GET | `/requests/mine` | student | kërkesat e studentit |
| GET | `/requests?status=IN_PREPARATION` | secretary | kërkesat, me emrin e studentit |
| POST | `/requests/:id/approve` | secretary | `{ version }`; 409 nëse dikush tjetër e ka ndryshuar |
| POST | `/requests/:id/reject` | secretary | `{ version, reason }` |
| GET | `/documents/mine` | student | dokumentet e lëshuara |
| GET | `/documents/:id/pdf` | pronari / secretary | shkarkon PDF-në me QR |
| GET | `/verify/:code` | publike | `{ valid: true, ... }` ose `{ valid: false }` |
| GET | `/reconciliation` | secretary | mospërputhjet dhe gjendja e outbox-it |

`document_type`: `student_certificate` ose `transcript`.

## Arkitektura

Një backend NestJS me module. Çdo modul ka tabelat e veta dhe nuk lexon tabelat e të tjerëve; modulet komunikojnë me evente.

| Moduli | Tabelat | Roli |
| --- | --- | --- |
| `users`, `auth` | `users` | përdoruesit, login me JWT |
| `finance` | `student_obligations` | detyrimet e studentit |
| `requests` | `document_requests` | kërkesat dhe automati i gjendjeve |
| `events` | `outbox`, `processed_events` | outbox, relay, konsumatorë idempotentë |
| `documents` | `issued_documents` | kodi unik, PDF me QR, verifikimi |
| `notifications` | — | email-et |
| `reconciliation` | — | raporti i mospërputhjeve |

Rrjedha e eventeve:

```
requests  --RequestApproved-->  documents  --DocumentIssued-->  notifications (email)
requests  --RequestRejected--------------------------------->  notifications (email)
```

## Konceptet e lëndës në kod

| Koncepti | Ku |
| --- | --- |
| Shtresat: controller → service → databazë | çdo modul |
| Modularitet: çdo modul pronar i tabelave të veta | `src/*/Entity` |
| Klient–shërbim me timeout | `Helper/with-timeout.ts`, `RequestsService.checkObligations` |
| RPC at-most-once: `Idempotency-Key` | `RequestsService.create` |
| Transactional outbox | `events/outbox.service.ts` |
| Relay me retry, backoff me jitter, dead-letter | `events/outbox-relay.service.ts`, `events/backoff.ts` |
| Pub-sub | `events/event-bus.service.ts` |
| Konsumator idempotent | `events/processed-events.service.ts` |
| Emërtimi: kodi unik dhe lookup, emri i pa-lidhur | `documents/document-code.ts`, `DocumentsService.verify` |
| Konkurrenca: versioni kundër konfliktit | `RequestsService.review` |
| Automati M = (Q, Σ, δ, q₀, F) | `requests/request-state-machine.ts` |
| Rakordimi | `reconciliation/reconciliation.service.ts` |

## Testet

```bash
npm test            # testet + chaos test (200 seed-e)
npm run test:e2e    # gjithë rrjedha mbi HTTP
```

Testet përdorin SQLite në memorie, kështu që nuk kanë nevojë për MySQL.

**Chaos test** (`test/chaos.spec.ts`): një broker në memorie dyfishon, vonon dhe ndryshon rendin e eventeve, me seed. Për çdo seed, rezultati duhet të jetë i njëjti: një dokument për çdo kërkesë të miratuar dhe një email për çdo event. Numri i seed-eve: `CHAOS_SEEDS=1000 npm test`.

Eksperiment për demo: hiq kontrollin `if (seen) return false;` te `processed-events.service.ts` dhe rinis testin. Dështon menjëherë me email të dyfishta.

## Demo e timeout-it

Në `.env` vendos `FINANCE_DELAY_MS=8000`. Aplikimi përgjigjet pas 5 sekondave dhe kërkesa merr `needs_manual_check: true`.
