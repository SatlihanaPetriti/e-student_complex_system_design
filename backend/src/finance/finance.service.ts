import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { setTimeout as sleep } from 'node:timers/promises';
import { Repository } from 'typeorm';
import { StudentObligationEntity } from './Entity/student-obligation.entity.js';

// Sillet si sherbimi i finances se universitetit.
// FINANCE_DELAY_MS simulon nje sherbim te ngadalte, per te treguar timeout-in ne demo.
@Injectable()
export class FinanceService {
    constructor(
        @InjectRepository(StudentObligationEntity)
        private readonly obligationRepository: Repository<StudentObligationEntity>,
        private readonly configService: ConfigService,
    ) {}

    public async hasDebts(studentId: number): Promise<boolean> {
        const delay = Number(this.configService.get<string>('FINANCE_DELAY_MS') ?? 0);
        if (delay > 0) await sleep(delay);
        const obligation = await this.obligationRepository.findOne({ where: { student_id: studentId } });
        return obligation?.has_debts ?? false;
    }

    public async setDebts(studentId: number, hasDebts: boolean): Promise<StudentObligationEntity> {
        return this.obligationRepository.save({ student_id: studentId, has_debts: hasDebts });
    }
}
