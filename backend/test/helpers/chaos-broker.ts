import { DomainEvent } from '../../src/events/event-types.js';

// Gjenerator i rastesishem me seed: i njejti seed jep te njejtin kaos,
// keshtu qe nje seed qe deshton eshte nje bug qe mund te perseritet.
export const seededRandom = (seed: number): (() => number) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

interface Scheduled {
    due: number;
    order: number;
    event: DomainEvent;
}

// Broker "at-least-once" ne memorie, si te udhezuesi i hotelit:
// dyfishon, vonon dhe ndryshon rendin e eventeve.
export class ChaosBroker {
    private readonly random: () => number;
    private queue: Scheduled[] = [];
    private clock = 0;
    private counter = 0;
    public delivered = 0;

    constructor(
        seed: number,
        private readonly duplicateProbability = 0.3,
        private readonly maxDelay = 20,
    ) {
        this.random = seededRandom(seed);
    }

    public publish(event: DomainEvent): void {
        const copies = this.random() < this.duplicateProbability ? 2 : 1;
        for (let i = 0; i < copies; i++) {
            const due = this.clock + Math.floor(this.random() * (this.maxDelay + 1));
            this.queue.push({ due, order: this.counter++, event });
        }
    }

    // Dergon eventet sipas kohes se mberritjes. afterEach lejon qe eventet e reja
    // (p.sh. DocumentIssued) te futen ne broker gjate ekzekutimit.
    public async run(handle: (event: DomainEvent) => Promise<void>, afterEach: () => Promise<void>): Promise<void> {
        while (this.queue.length > 0) {
            this.queue.sort((a, b) => a.due - b.due || a.order - b.order);
            const next = this.queue.shift() as Scheduled;
            this.clock = Math.max(this.clock, next.due);
            await handle(next.event);
            this.delivered++;
            await afterEach();
        }
    }
}
