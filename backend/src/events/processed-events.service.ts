import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { isUniqueViolation } from '../Helper/database-errors.js';
import { ProcessedEventEntity } from './Entity/processed-event.entity.js';

@Injectable()
export class ProcessedEventsService {
    constructor(private readonly dataSource: DataSource) {}

    // Ekzekuton punen e konsumatorit nje here te vetme per cdo event_id.
    // event_id ruhet ne TE NJEJTIN transaksion me punen: nese puna deshton,
    // asgje nuk ruhet dhe eventi riprovohet; nese eventi vjen dy here, kalohet.
    // Kthen false kur eventi ishte perpunuar me pare.
    public async runOnce(
        consumer: string,
        eventId: string,
        work: (manager: EntityManager) => Promise<void>,
    ): Promise<boolean> {
        try {
            return await this.dataSource.transaction(async (manager) => {
                const seen = await manager.findOne(ProcessedEventEntity, {
                    where: { consumer, event_id: eventId },
                });
                if (seen) return false;
                await manager.insert(ProcessedEventEntity, { consumer, event_id: eventId });
                await work(manager);
                return true;
            });
        } catch (error) {
            // Dy dergesa te njejta njekohesisht: e dyta perplaset te PRIMARY KEY.
            if (isUniqueViolation(error)) return false;
            throw error;
        }
    }
}
