import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsConsumer } from './documents.consumer.js';
import { DocumentsController } from './documents.controller.js';
import { DocumentsService } from './documents.service.js';
import { IssuedDocumentEntity } from './Entity/issued-document.entity.js';
import { PdfService } from './pdf.service.js';
import { VerifyController } from './verify.controller.js';

@Module({
    imports: [TypeOrmModule.forFeature([IssuedDocumentEntity])],
    controllers: [DocumentsController, VerifyController],
    providers: [DocumentsService, PdfService, DocumentsConsumer],
    exports: [DocumentsService],
})
export class DocumentsModule {}
