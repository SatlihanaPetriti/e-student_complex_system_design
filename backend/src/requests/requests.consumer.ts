import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventBusService } from '../events/event-bus.service.js';
import { EventType } from '../events/event-types.js';
import { RequestsService } from './requests.service.js';

export const REQUESTS_CONSUMER = 'requests';

// RequestSubmitted -> kontrolli automatik i detyrimeve.
@Injectable()
export class RequestsConsumer implements OnModuleInit {
    constructor(
        private readonly eventBus: EventBusService,
        private readonly requestsService: RequestsService,
    ) {}

    public onModuleInit(): void {
        this.eventBus.subscribe(EventType.REQUEST_SUBMITTED, REQUESTS_CONSUMER, (event) =>
            this.requestsService.checkSubmitted(event.payload),
        );
    }
}
