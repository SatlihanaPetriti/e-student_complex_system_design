import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsModule } from '../documents/documents.module.js';
import { OutboxEntity } from '../events/Entity/outbox.entity.js';
import { DocumentRequestEntity } from '../requests/Entity/document-request.entity.js';
import { ReconciliationController } from './reconciliation.controller.js';
import { ReconciliationService } from './reconciliation.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([DocumentRequestEntity, OutboxEntity]), DocumentsModule],
    controllers: [ReconciliationController],
    providers: [ReconciliationService],
})
export class ReconciliationModule {}
