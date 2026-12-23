import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventBusService } from '../events/event-bus.service.js';
import { DomainEvent, EventType } from '../events/event-types.js';
import { ProcessedEventsService } from '../events/processed-events.service.js';
import { DocumentType } from '../requests/Entity/document-request.entity.js';
import { EmailService } from './email.service.js';

export const NOTIFICATIONS_CONSUMER = 'notifications';

const DOCUMENT_NAMES: Record<DocumentType, string> = {
    [DocumentType.STUDENT_CERTIFICATE]: 'vertetimi i studentit',
    [DocumentType.TRANSCRIPT]: 'lista e notave',
};

// Konsumator idempotent: dergon nje email per cdo event, edhe nese eventi vjen dy here.
// Nese emaili deshton, transaksioni kthehet mbrapsht dhe relay-i e riprovon me vone.
@Injectable()
export class NotificationsConsumer implements OnModuleInit {
    constructor(
        private readonly eventBus: EventBusService,
        private readonly processedEvents: ProcessedEventsService,
        private readonly emailService: EmailService,
        private readonly configService: ConfigService,
    ) {}

    public onModuleInit(): void {
        this.eventBus.subscribe(EventType.DOCUMENT_ISSUED, NOTIFICATIONS_CONSUMER, (event) =>
            this.onDocumentIssued(event),
        );
        this.eventBus.subscribe(EventType.REQUEST_REJECTED, NOTIFICATIONS_CONSUMER, (event) =>
            this.onRequestRejected(event),
        );
    }

    public async onDocumentIssued(event: DomainEvent<EventType.DOCUMENT_ISSUED>): Promise<boolean> {
        const p = event.payload;
        const frontendUrl = this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:5173';
        return this.processedEvents.runOnce(NOTIFICATIONS_CONSUMER, event.event_id, async () => {
            await this.emailService.send({
                to: p.student_email,
                subject: 'Dokumenti juaj eshte gati',
                html: `
                    <p>Pershendetje ${p.student_name},</p>
                    <p>${DOCUMENT_NAMES[p.document_type]} juaj eshte gati.</p>
                    <p>Kodi i dokumentit: <b>${p.code}</b></p>
                    <p>Mund ta shkarkoni te <a href="${frontendUrl}/applications">Aplikimet e mia</a>.</p>
                `,
            });
        });
    }

    public async onRequestRejected(event: DomainEvent<EventType.REQUEST_REJECTED>): Promise<boolean> {
        const p = event.payload;
        return this.processedEvents.runOnce(NOTIFICATIONS_CONSUMER, event.event_id, async () => {
            await this.emailService.send({
                to: p.student_email,
                subject: 'Kerkesa juaj u refuzua',
                html: `
                    <p>Pershendetje ${p.student_name},</p>
                    <p>Kerkesa per ${DOCUMENT_NAMES[p.document_type]} u refuzua.</p>
                    <p>Arsyeja: ${p.reason}</p>
                `,
            });
        });
    }
}
