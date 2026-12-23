import { CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

// Konsumator idempotent: (consumer, event_id) mund te ruhet vetem nje here.
@Entity('processed_events')
export class ProcessedEventEntity {
    @PrimaryColumn({ type: 'varchar', length: 60 })
    consumer: string;

    @PrimaryColumn({ type: 'varchar', length: 36 })
    event_id: string;

    @CreateDateColumn()
    processed_at: Date;
}
