import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventBusService } from '../events/event-bus.service.js';
import { DomainEvent, EventType } from '../events/event-types.js';
import { ProcessedEventsService } from '../events/processed-events.service.js';
import { DocumentsService } from './documents.service.js';

export const DOCUMENTS_CONSUMER = 'documents';

// Konsumator idempotent: RequestApproved -> leshon dokumentin (nje here).
@Injectable()
export class DocumentsConsumer implements OnModuleInit {
    constructor(
        private readonly eventBus: EventBusService,
        private readonly processedEvents: ProcessedEventsService,
        private readonly documentsService: DocumentsService,
    ) {}

    public onModuleInit(): void {
        this.eventBus.subscribe(EventType.REQUEST_APPROVED, DOCUMENTS_CONSUMER, (event) => this.handle(event));
    }

    public async handle(event: DomainEvent<EventType.REQUEST_APPROVED>): Promise<boolean> {
        return this.processedEvents.runOnce(DOCUMENTS_CONSUMER, event.event_id, async (manager) => {
            await this.documentsService.issueForApprovedRequest(manager, event.payload);
        });
    }
}
