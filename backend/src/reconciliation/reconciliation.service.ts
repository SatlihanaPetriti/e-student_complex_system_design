import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, LessThan, Not, Repository } from 'typeorm';
import { DocumentsService } from '../documents/documents.service.js';
import { OutboxEntity } from '../events/Entity/outbox.entity.js';
import { DocumentRequestEntity, RequestStatus } from '../requests/Entity/document-request.entity.js';

export interface ReconciliationReport {
    checked_at: Date;
    ready_without_document: string[];
    outbox_pending: number;
    outbox_dead: number;
    dead_events: { event_id: string; type: string; attempts: number; last_error: string | null }[];
}

// Rakordimi: krahason burimet e se vertetes dhe raporton mospërputhjet.
// Cdo kerkese READY me e vjeter se 1 minute duhet te kete dokument.
@Injectable()
export class ReconciliationService {
    constructor(
        @InjectRepository(DocumentRequestEntity)
        private readonly requestRepository: Repository<DocumentRequestEntity>,
        @InjectRepository(OutboxEntity)
        private readonly outboxRepository: Repository<OutboxEntity>,
        private readonly documentsService: DocumentsService,
    ) {}

    public async report(now: Date = new Date()): Promise<ReconciliationReport> {
        const ready = await this.requestRepository.find({
            where: { status: RequestStatus.READY, updated_at: LessThan(new Date(now.getTime() - 60_000)) },
        });
        const documents = await this.documentsService.findByRequestIds(ready.map((r) => r.id));
        const withDocument = new Set(documents.map((d) => d.request_id));

        const outbox_pending = await this.outboxRepository.count({
            where: { published_at: IsNull(), dead_at: IsNull() },
        });
        const dead = await this.outboxRepository.find({ where: { dead_at: Not(IsNull()) }, order: { id: 'ASC' } });

        return {
            checked_at: now,
            ready_without_document: ready.filter((r) => !withDocument.has(r.id)).map((r) => r.id),
            outbox_pending,
            outbox_dead: dead.length,
            dead_events: dead.map((e) => ({
                event_id: e.event_id,
                type: e.type,
                attempts: e.attempts,
                last_error: e.last_error,
            })),
        };
    }
}
