import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { backoffMs } from './backoff.js';
import { OutboxEntity } from './Entity/outbox.entity.js';
import { EventBusService } from './event-bus.service.js';
import { DomainEvent, EventType } from './event-types.js';

export const MAX_ATTEMPTS = 5;

// Relay: lexon outbox-in dhe publikon eventet qe s'jane publikuar.
// Nese relay-i bie pas publikimit por para shenimit "published", eventi
// dergohet perseri. Ky dyfish eshte i pranueshem: konsumatoret jane idempotente.
@Injectable()
export class OutboxRelayService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(OutboxRelayService.name);
    private timer: NodeJS.Timeout | undefined;
    private running = false;

    constructor(
        @InjectRepository(OutboxEntity)
        private readonly outboxRepository: Repository<OutboxEntity>,
        private readonly eventBus: EventBusService,
        private readonly configService: ConfigService,
    ) {}

    public onModuleInit(): void {
        if (this.configService.get<string>('OUTBOX_RELAY_ENABLED') === 'false') return;
        const interval = Number(this.configService.get<string>('OUTBOX_RELAY_INTERVAL_MS') ?? 1000);
        this.timer = setInterval(() => {
            void this.relayOnce();
        }, interval);
    }

    public onModuleDestroy(): void {
        if (this.timer) clearInterval(this.timer);
    }

    // Nje kalim mbi outbox-in. Kthen sa evente u publikuan.
    public async relayOnce(now: Date = new Date()): Promise<number> {
        if (this.running) return 0;
        this.running = true;
        try {
            const candidates = await this.outboxRepository.find({
                where: { published_at: IsNull(), dead_at: IsNull() },
                order: { id: 'ASC' },
                take: 50,
            });
            let published = 0;
            for (const row of candidates) {
                if (row.next_attempt_at && row.next_attempt_at > now) continue;
                if (await this.publish(row, now)) published++;
            }
            return published;
        } finally {
            this.running = false;
        }
    }

    private async publish(row: OutboxEntity, now: Date): Promise<boolean> {
        const event: DomainEvent = {
            event_id: row.event_id,
            type: row.type as EventType,
            payload: row.payload as unknown as DomainEvent['payload'],
        };
        try {
            await this.eventBus.dispatch(event);
            await this.outboxRepository.update(row.id, { published_at: new Date(), last_error: null });
            return true;
        } catch (error) {
            const attempts = row.attempts + 1;
            const message = error instanceof Error ? error.message : String(error);
            const dead = attempts >= MAX_ATTEMPTS;
            await this.outboxRepository.update(row.id, {
                attempts,
                last_error: message,
                next_attempt_at: new Date(now.getTime() + backoffMs(attempts)),
                dead_at: dead ? new Date() : null,
            });
            this.logger.warn(
                `Event ${row.type} ${row.event_id} failed (attempt ${attempts}/${MAX_ATTEMPTS})${dead ? ' -> dead-letter' : ''}: ${message}`,
            );
            return false;
        }
    }
}
