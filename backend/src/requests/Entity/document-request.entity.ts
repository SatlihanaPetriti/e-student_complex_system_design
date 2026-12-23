import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export enum DocumentType {
    STUDENT_CERTIFICATE = 'student_certificate',
    TRANSCRIPT = 'transcript',
}

export enum RequestStatus {
    SUBMITTED = 'SUBMITTED',
    IN_PREPARATION = 'IN_PREPARATION',
    READY = 'READY',
    REJECTED = 'REJECTED',
}

@Entity('document_requests')
export class DocumentRequestEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    // Celesi qe dergon klienti: e njejta kerkese e derguar dy here krijon vetem nje rresht.
    @Column({ type: 'varchar', length: 64, unique: true })
    idempotency_key: string;

    @Column({ type: 'int' })
    student_id: number;

    @Column({ type: 'varchar', length: 40 })
    document_type: DocumentType;

    @Column({ type: 'varchar', length: 20, default: RequestStatus.SUBMITTED })
    status: RequestStatus;

    // Rritet me 1 ne cdo ndryshim gjendjeje; pengon konfliktin mes dy sekretareve.
    @Column({ type: 'int', default: 0 })
    version: number;

    @Column({ type: 'text', nullable: true })
    reject_reason: string | null;

    // True kur kontrolli i detyrimeve kaloi afatin (timeout): sekretaria kontrollon me dore.
    @Column({ type: 'boolean', default: false })
    needs_manual_check: boolean;

    @Column({ type: 'int', nullable: true })
    reviewed_by: number | null;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
