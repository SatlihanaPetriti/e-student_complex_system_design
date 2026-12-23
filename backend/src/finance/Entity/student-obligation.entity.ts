import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// Tabela e modulit Finance. Asnje modul tjeter nuk e lexon direkt:
// moduli Requests pyet FinanceService.
@Entity('student_obligations')
export class StudentObligationEntity {
    @PrimaryColumn({ type: 'int' })
    student_id: number;

    @Column({ type: 'boolean', default: false })
    has_debts: boolean;

    @UpdateDateColumn()
    updated_at: Date;
}
