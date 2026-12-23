import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutboxEntity } from './Entity/outbox.entity.js';
import { ProcessedEventEntity } from './Entity/processed-event.entity.js';
import { EventBusService } from './event-bus.service.js';
import { OutboxRelayService } from './outbox-relay.service.js';
import { OutboxService } from './outbox.service.js';
import { ProcessedEventsService } from './processed-events.service.js';

@Global()
@Module({
    imports: [TypeOrmModule.forFeature([OutboxEntity, ProcessedEventEntity])],
    providers: [EventBusService, OutboxService, OutboxRelayService, ProcessedEventsService],
    exports: [EventBusService, OutboxService, OutboxRelayService, ProcessedEventsService],
})
export class EventsModule {}
