import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ENTITIES } from './entities.js';

export const databaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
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
