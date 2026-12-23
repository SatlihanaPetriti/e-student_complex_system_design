import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentObligationEntity } from './Entity/student-obligation.entity.js';
import { FinanceService } from './finance.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([StudentObligationEntity])],
    providers: [FinanceService],
    exports: [FinanceService],
})
export class FinanceModule {}
