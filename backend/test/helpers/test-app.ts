import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { ENTITIES } from '../../src/database/entities.js';
import { DocumentsConsumer } from '../../src/documents/documents.consumer.js';
import { DocumentsService } from '../../src/documents/documents.service.js';
import { IssuedDocumentEntity } from '../../src/documents/Entity/issued-document.entity.js';
import { OutboxEntity } from '../../src/events/Entity/outbox.entity.js';
import { EventBusService } from '../../src/events/event-bus.service.js';
import { OutboxRelayService } from '../../src/events/outbox-relay.service.js';
import { OutboxService } from '../../src/events/outbox.service.js';
import { ProcessedEventsService } from '../../src/events/processed-events.service.js';
import { StudentObligationEntity } from '../../src/finance/Entity/student-obligation.entity.js';
import { FinanceService } from '../../src/finance/finance.service.js';
import { EmailMessage, EmailService } from '../../src/notifications/email.service.js';
import { NotificationsConsumer } from '../../src/notifications/notifications.consumer.js';
import { ReconciliationService } from '../../src/reconciliation/reconciliation.service.js';
import { DocumentRequestEntity } from '../../src/requests/Entity/document-request.entity.js';
import { RequestsService } from '../../src/requests/requests.service.js';
import { UserEntity, UserRole } from '../../src/users/Entity/user.entity.js';
import { UsersService } from '../../src/users/users.service.js';

// Email i rremë: ruan mesazhet; mund te behet qe te deshtoje.
export class FakeEmailService {
    public sent: EmailMessage[] = [];
    public failing = false;

    public async send(message: EmailMessage): Promise<void> {
        if (this.failing) throw new Error('SMTP down');
        this.sent.push(message);
    }
}

export interface TestApp {
    dataSource: DataSource;
    config: ConfigService;
    email: FakeEmailService;
    eventBus: EventBusService;
    requests: RequestsService;
    documents: DocumentsService;
    documentsConsumer: DocumentsConsumer;
    notificationsConsumer: NotificationsConsumer;
    relay: OutboxRelayService;
    reconciliation: ReconciliationService;
    users: { arta: UserEntity; blerim: UserEntity; klea: UserEntity; sec1: UserEntity; sec2: UserEntity };
}

// Ndertohet i njejti graf sherbimesh si ne aplikacion, por mbi SQLite ne memorie.
export const createTestApp = async (env: Record<string, string> = {}): Promise<TestApp> => {
    const dataSource = new DataSource({
        type: 'better-sqlite3',
        database: ':memory:',
        entities: ENTITIES,
        synchronize: true,
    });
    await dataSource.initialize();

    const config = new ConfigService({ FINANCE_TIMEOUT_MS: '5000', FINANCE_DELAY_MS: '0', ...env });
    const email = new FakeEmailService();
    const eventBus = new EventBusService();
    const outbox = new OutboxService();
    const processed = new ProcessedEventsService(dataSource);
    const usersService = new UsersService(dataSource.getRepository(UserEntity));
    const finance = new FinanceService(dataSource.getRepository(StudentObligationEntity), config);
    const requests = new RequestsService(
        dataSource.getRepository(DocumentRequestEntity),
        dataSource,
        finance,
        usersService,
        outbox,
        config,
    );
    const documents = new DocumentsService(dataSource.getRepository(IssuedDocumentEntity), outbox);
    const documentsConsumer = new DocumentsConsumer(eventBus, processed, documents);
    const notificationsConsumer = new NotificationsConsumer(
        eventBus,
        processed,
        email as unknown as EmailService,
        config,
    );
    documentsConsumer.onModuleInit();
    notificationsConsumer.onModuleInit();
    const relay = new OutboxRelayService(dataSource.getRepository(OutboxEntity), eventBus, config);
    const reconciliation = new ReconciliationService(
        dataSource.getRepository(DocumentRequestEntity),
        dataSource.getRepository(OutboxEntity),
        documents,
    );

    const password = await bcrypt.hash('test123', 4);
    const make = (name: string, role: UserRole) =>
        usersService.create({ name, lastname: 'Test', email: `${name.toLowerCase()}@test.al`, password, role });
    const users = {
        arta: await make('Arta', UserRole.STUDENT),
        blerim: await make('Blerim', UserRole.STUDENT),
        klea: await make('Klea', UserRole.STUDENT),
        sec1: await make('Sec1', UserRole.SECRETARY),
        sec2: await make('Sec2', UserRole.SECRETARY),
    };
    await finance.setDebts(users.blerim.id, true);

    return {
        dataSource,
        config,
        email,
        eventBus,
        requests,
        documents,
        documentsConsumer,
        notificationsConsumer,
        relay,
        reconciliation,
        users,
    };
};
