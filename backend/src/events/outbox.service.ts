import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { EntityManager } from 'typeorm';
import { OutboxEntity } from './Entity/outbox.entity.js';
import { EventPayloads, EventType } from './event-types.js';

@Injectable()
export class OutboxService {
    // Thirret GJITHMONE me manager-in e transaksionit te biznesit:
    // ose ruhen te dyja (te dhenat + eventi), ose asnjera.
    public async add<T extends EventType>(
        manager: EntityManager,
        type: T,
        payload: EventPayloads[T],
    ): Promise<OutboxEntity> {
        const row = manager.create(OutboxEntity, {
            event_id: randomUUID(),
            type,
            payload: payload as unknown as Record<string, unknown>,
        });
        return manager.save(OutboxEntity, row);
    }
}
