import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { isUniqueViolation } from '../Helper/database-errors.js';
import { TIMEOUT, withTimeout } from '../Helper/with-timeout.js';
import { EventType, RequestSubmittedPayload } from '../events/event-types.js';
import { OutboxService } from '../events/outbox.service.js';
import { FinanceService } from '../finance/finance.service.js';
import { UserEntity } from '../users/Entity/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { DocumentRequestEntity, RequestStatus } from './Entity/document-request.entity.js';
import { CreateRequestDto } from './DTO/create-request.dto.js';
import { nextStatus, RequestAction } from './request-state-machine.js';

export const DEBTS_REASON = 'Keni detyrime financiare te papaguara.';

export interface CreateRequestResult {
    request: DocumentRequestEntity;
    replayed: boolean;
}

export interface RequestWithStudent extends DocumentRequestEntity {
    student: { id: number; name: string; lastname: string; email: string } | null;
}

@Injectable()
export class RequestsService {
    private readonly logger = new Logger(RequestsService.name);

    constructor(
        @InjectRepository(DocumentRequestEntity)
        private readonly requestRepository: Repository<DocumentRequestEntity>,
        private readonly dataSource: DataSource,
        private readonly financeService: FinanceService,
        private readonly usersService: UsersService,
        private readonly outboxService: OutboxService,
        private readonly configService: ConfigService,
    ) {}

    // Studenti aplikon. E njejta Idempotency-Key e derguar dy here (klikim i dyfishte,
    // rrjeti qe riprovon) kthen te njejten kerkese: RPC at-most-once (Leksioni 1).
    public async create(
        student: UserEntity,
        dto: CreateRequestDto,
        idempotencyKey: string | undefined,
    ): Promise<CreateRequestResult> {
        if (!idempotencyKey || idempotencyKey.length < 8 || idempotencyKey.length > 64) {
            throw new ErrorHandler('Header Idempotency-Key (8-64 characters) is required', HttpStatus.BAD_REQUEST);
        }

        const existing = await this.findByKey(idempotencyKey, student.id);
        if (existing) return { request: existing, replayed: true };

        try {
            // Kerkesa dhe eventi ruhen bashke; kontrolli i detyrimeve behet me pas,
            // keshtu qe studenti e sheh menjehere statusin SUBMITTED.
            const request = await this.dataSource.transaction(async (manager) => {
                const saved = await manager.save(
                    DocumentRequestEntity,
                    manager.create(DocumentRequestEntity, {
                        idempotency_key: idempotencyKey,
                        student_id: student.id,
                        document_type: dto.document_type,
                        status: RequestStatus.SUBMITTED,
                        version: 1,
                    }),
                );
                await this.outboxService.add(manager, EventType.REQUEST_SUBMITTED, {
                    request_id: saved.id,
                    document_type: saved.document_type,
                    ...this.studentInfo(student),
                });
                return saved;
            });
            return { request, replayed: false };
        } catch (error) {
            // Dy kerkesa me te njejtin celes erdhen njekohesisht: e dyta merr pergjigjen e te pares.
            if (isUniqueViolation(error)) {
                const winner = await this.findByKey(idempotencyKey, student.id);
                if (winner) return { request: winner, replayed: true };
            }
            throw error;
        }
    }

    // Kontrolli automatik: SUBMITTED -> IN_PREPARATION ose REJECTED.
    // Nese eventi vjen dy here, UPDATE-i me kushtin "status = SUBMITTED" s'ndryshon asgje.
    public async checkSubmitted(payload: RequestSubmittedPayload): Promise<void> {
        const action = await this.checkObligations(payload.student_id);
        const status = nextStatus(RequestStatus.SUBMITTED, action) as RequestStatus;
        const rejected = status === RequestStatus.REJECTED;

        await this.dataSource.transaction(async (manager) => {
            const result = await manager
                .createQueryBuilder()
                .update(DocumentRequestEntity)
                .set({
                    status,
                    version: () => 'version + 1',
                    reject_reason: rejected ? DEBTS_REASON : null,
                    needs_manual_check: action === RequestAction.CHECK_TIMED_OUT,
                })
                .where('id = :id AND status = :submitted', {
                    id: payload.request_id,
                    submitted: RequestStatus.SUBMITTED,
                })
                .execute();
            if (result.affected !== 1 || !rejected) return;

            const updated = (await manager.findOne(DocumentRequestEntity, {
                where: { id: payload.request_id },
            })) as DocumentRequestEntity;
            await this.outboxService.add(manager, EventType.REQUEST_REJECTED, {
                ...payload,
                reason: DEBTS_REASON,
                version: updated.version,
            });
        });
    }

    public async findMine(studentId: number): Promise<DocumentRequestEntity[]> {
        return this.requestRepository.find({
            where: { student_id: studentId },
            order: { created_at: 'DESC' },
        });
    }

    public async findAll(status?: RequestStatus): Promise<RequestWithStudent[]> {
        const requests = await this.requestRepository.find({
            where: status ? { status } : {},
            order: { created_at: 'ASC' },
        });
        const students = await this.usersService.findByIds([...new Set(requests.map((r) => r.student_id))]);
        const byId = new Map(students.map((s) => [s.id, s]));
        return requests.map((request) => {
            const s = byId.get(request.student_id);
            return {
                ...request,
                student: s ? { id: s.id, name: s.name, lastname: s.lastname, email: s.email } : null,
            };
        });
    }

    public async approve(id: string, version: number, reviewer: UserEntity): Promise<DocumentRequestEntity> {
        return this.review(id, version, reviewer, RequestAction.APPROVE, null);
    }

    public async reject(
        id: string,
        version: number,
        reason: string,
        reviewer: UserEntity,
    ): Promise<DocumentRequestEntity> {
        return this.review(id, version, reviewer, RequestAction.REJECT, reason);
    }

    // Konkurrenca (Leksioni 3): ndryshimi behet vetem nese versioni ne databaze
    // eshte ende ai qe pa sekretaria. Nese dy sekretare veprojne njekohesisht,
    // e dyta merr 409 dhe kerkesa nuk mund te jete njekohesisht READY dhe REJECTED.
    private async review(
        id: string,
        version: number,
        reviewer: UserEntity,
        action: RequestAction.APPROVE | RequestAction.REJECT,
        reason: string | null,
    ): Promise<DocumentRequestEntity> {
        return this.dataSource.transaction(async (manager) => {
            const request = await manager.findOne(DocumentRequestEntity, { where: { id } });
            if (!request) {
                throw new ErrorHandler('Request not found', HttpStatus.NOT_FOUND);
            }
            const target = nextStatus(request.status, action);
            if (!target) {
                throw new ErrorHandler(`Request in status ${request.status} cannot be changed`, HttpStatus.CONFLICT);
            }

            const result = await manager
                .createQueryBuilder()
                .update(DocumentRequestEntity)
                .set({
                    status: target,
                    version: () => 'version + 1',
                    reviewed_by: reviewer.id,
                    reject_reason: reason,
                })
                .where('id = :id AND version = :version AND status = :status', {
                    id,
                    version,
                    status: request.status,
                })
                .execute();

            if (result.affected !== 1) {
                throw new ErrorHandler(
                    'Request was changed by someone else. Refresh and try again.',
                    HttpStatus.CONFLICT,
                );
            }

            const updated = (await manager.findOne(DocumentRequestEntity, { where: { id } })) as DocumentRequestEntity;
            await this.publishReviewEvent(manager, updated, reason);
            return updated;
        });
    }

    private async publishReviewEvent(
        manager: EntityManager,
        request: DocumentRequestEntity,
        reason: string | null,
    ): Promise<void> {
        const student = await this.usersService.findById(request.student_id);
        if (!student) {
            throw new ErrorHandler('Student not found', HttpStatus.NOT_FOUND);
        }
        const base = {
            request_id: request.id,
            document_type: request.document_type,
            version: request.version,
            ...this.studentInfo(student),
        };
        if (request.status === RequestStatus.READY) {
            await this.outboxService.add(manager, EventType.REQUEST_APPROVED, base);
        } else {
            await this.outboxService.add(manager, EventType.REQUEST_REJECTED, { ...base, reason: reason ?? '' });
        }
    }

    private async checkObligations(studentId: number): Promise<RequestAction> {
        const timeoutMs = Number(this.configService.get<string>('FINANCE_TIMEOUT_MS') ?? 5000);
        const result = await withTimeout(this.financeService.hasDebts(studentId), timeoutMs);
        if (result === TIMEOUT) {
            this.logger.warn(
                `Finance check for student ${studentId} timed out after ${timeoutMs} ms; manual check needed`,
            );
            return RequestAction.CHECK_TIMED_OUT;
        }
        return result ? RequestAction.HAS_DEBTS : RequestAction.CHECK_PASSED;
    }

    private async findByKey(key: string, studentId: number): Promise<DocumentRequestEntity | null> {
        const request = await this.requestRepository.findOne({ where: { idempotency_key: key } });
        if (request && request.student_id !== studentId) {
            throw new ErrorHandler('Idempotency-Key already used', HttpStatus.CONFLICT);
        }
        return request;
    }

    private studentInfo(student: UserEntity) {
        return {
            student_id: student.id,
            student_name: `${student.name} ${student.lastname}`,
            student_email: student.email,
        };
    }
}
