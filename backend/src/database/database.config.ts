import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ENTITIES } from './entities.js';

export const databaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
    // DB_TYPE=better-sqlite3 perdoret vetem nga testet e2e (databaze ne memorie).
    if (configService.get<string>('DB_TYPE') === 'better-sqlite3') {
        return { type: 'better-sqlite3', database: ':memory:', entities: ENTITIES, synchronize: true };
    }
    return {
        type: 'mysql',
        host: configService.get<string>('DB_HOST') ?? 'localhost',
        port: Number(configService.get<string>('DB_PORT') ?? 3306),
        username: configService.get<string>('DB_USERNAME') ?? 'root',
        password: configService.get<string>('DB_PASSWORD') ?? '',
        database: configService.get<string>('DB_NAME') ?? 'e_studenti',
        entities: ENTITIES,
        synchronize: configService.get<string>('DB_SYNCHRONIZE') !== 'false',
    };
};
