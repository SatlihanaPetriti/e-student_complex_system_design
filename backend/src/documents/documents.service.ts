import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { isUniqueViolation } from '../Helper/database-errors.js';
import { EventType, RequestApprovedPayload } from '../events/event-types.js';
import { OutboxService } from '../events/outbox.service.js';
import { UserEntity, UserRole } from '../users/Entity/user.entity.js';
import { generateDocumentCode } from './document-code.js';
import { IssuedDocumentEntity } from './Entity/issued-document.entity.js';

export interface VerificationResult {
    valid: boolean;
    code: string;
    student_name?: string;
    document_type?: string;
    issued_at?: Date;
}

@Injectable()
export class DocumentsService {
    constructor(
        @InjectRepository(IssuedDocumentEntity)
        private readonly documentRepository: Repository<IssuedDocumentEntity>,
        private readonly outboxService: OutboxService,
    ) {}

    // Thirret nga konsumatori, brenda transaksionit te tij.
    public async issueForApprovedRequest(
        manager: EntityManager,
        payload: RequestApprovedPayload,
    ): Promise<IssuedDocumentEntity> {
        const existing = await manager.findOne(IssuedDocumentEntity, { where: { request_id: payload.request_id } });
        if (existing) return existing;

        // Nese kodi i rastesishem perplaset (shume e rralle), provojme perseri.
        for (let attempt = 0; attempt < 5; attempt++) {
            try {
                const document = await manager.save(
                    IssuedDocumentEntity,
                    manager.create(IssuedDocumentEntity, {
                        request_id: payload.request_id,
                        code: generateDocumentCode(),
                        student_id: payload.student_id,
                        student_name: payload.student_name,
                        document_type: payload.document_type,
                    }),
                );
                await this.outboxService.add(manager, EventType.DOCUMENT_ISSUED, {
                    document_id: document.id,
                    request_id: document.request_id,
                    document_type: document.document_type,
                    code: document.code,
                    student_id: payload.student_id,
                    student_name: payload.student_name,
                    student_email: payload.student_email,
                });
                return document;
            } catch (error) {
                if (!isUniqueViolation(error) || attempt === 4) throw error;
            }
        }
        throw new ErrorHandler('Failed to generate document code', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    public async findMine(studentId: number): Promise<IssuedDocumentEntity[]> {
        return this.documentRepository.find({ where: { student_id: studentId }, order: { issued_at: 'DESC' } });
    }

    public async findForUser(id: number, user: UserEntity): Promise<IssuedDocumentEntity> {
        const document = await this.documentRepository.findOne({ where: { id } });
        if (!document) {
            throw new ErrorHandler('Document not found', HttpStatus.NOT_FOUND);
        }
        if (user.role === UserRole.STUDENT && document.student_id !== user.id) {
            throw new ErrorHandler('Access denied', HttpStatus.FORBIDDEN);
        }
        return document;
    }

    public async findByRequestIds(requestIds: string[]): Promise<IssuedDocumentEntity[]> {
        if (requestIds.length === 0) return [];
        return this.documentRepository
            .createQueryBuilder('d')
            .where('d.request_id IN (:...ids)', { ids: requestIds })
            .getMany();
    }

    // Lookup (Leksioni 2): kod -> dokument. Nje kod qe s'ekziston eshte emer i pa-lidhur.
    public async verify(code: string): Promise<VerificationResult> {
        const normalized = code.trim().toUpperCase();
        const document = await this.documentRepository.findOne({ where: { code: normalized } });
        if (!document) return { valid: false, code: normalized };
        return {
            valid: true,
            code: document.code,
            student_name: document.student_name,
            document_type: document.document_type,
            issued_at: document.issued_at,
        };
    }
}
