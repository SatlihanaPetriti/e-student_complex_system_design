import { Injectable } from '@nestjs/common';
import { DomainEvent, EventType } from './event-types.js';

export type EventHandler<T extends EventType = EventType> = (event: DomainEvent<T>) => Promise<unknown>;

interface Subscription {
    consumer: string;
    handler: EventHandler<any>;
}

// Regjistri i subscriber-ave (pub-sub, Leksioni 1).
// Publikuesi nuk di kush e merr eventin; relay-i ia shperndan te gjitheve.
@Injectable()
export class EventBusService {
    private readonly subscriptions = new Map<string, Subscription[]>();

    public subscribe<T extends EventType>(type: T, consumer: string, handler: EventHandler<T>): void {
        const list = this.subscriptions.get(type) ?? [];
        list.push({ consumer, handler });
        this.subscriptions.set(type, list);
    }

    public subscribersOf(type: string): Subscription[] {
        return this.subscriptions.get(type) ?? [];
    }

    // Dergon eventin te cdo subscriber. Nese nje deshton, gabimi kthehet te relay-i,
    // i cili e riprovon me vone; subscriber-at qe e kane perpunuar e injorojne dyfishin.
    public async dispatch(event: DomainEvent): Promise<void> {
        for (const { handler } of this.subscribersOf(event.type)) {
            await handler(event);
        }
    }
}
