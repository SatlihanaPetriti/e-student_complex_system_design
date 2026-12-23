import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Transactional outbox: eventi ruhet ne te njejtin transaksion me te dhenat.
// Relay-i e publikon me vone, keshtu qe eventi nuk humbet kurre.
@Entity('outbox')
export class OutboxEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 36, unique: true })
    event_id: string;

    @Column({ type: 'varchar', length: 60 })
    type: string;

    @Column({ type: 'simple-json' })
    payload: Record<string, unknown>;

    @Column({ type: 'int', default: 0 })
    attempts: number;

    @Column({ type: 'datetime', nullable: true })
    next_attempt_at: Date | null;

    @Column({ type: 'text', nullable: true })
    last_error: string | null;

    @CreateDateColumn()
    created_at: Date;

    @Column({ type: 'datetime', nullable: true })
    published_at: Date | null;

    // Pas MAX_ATTEMPTS deshtimesh eventi del ketu (dead-letter) per kontroll manual.
    @Column({ type: 'datetime', nullable: true })
    dead_at: Date | null;
}
