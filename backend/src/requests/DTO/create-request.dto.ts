import { IsEnum } from 'class-validator';
import { DocumentType } from '../Entity/document-request.entity.js';

export class CreateRequestDto {
    @IsEnum(DocumentType)
    document_type: DocumentType;
}
