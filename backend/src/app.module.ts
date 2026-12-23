import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { databaseConfig } from './database/database.config.js';
import { DocumentsModule } from './documents/documents.module.js';
import { EventsModule } from './events/events.module.js';
import { FinanceModule } from './finance/finance.module.js';
import { AuthMiddleware } from './Middleware/auth.middleware.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { ReconciliationModule } from './reconciliation/reconciliation.module.js';
import { RequestsModule } from './requests/requests.module.js';
import { SeedModule } from './seed/seed.module.js';
import { UsersModule } from './users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

// Observe (tracing/metrics) ndizet vetem kur ka celesa ne .env.
const observeImports = process.env.OBSERVE_APP_KEY
    ? [
          ObserveModule.forRoot({
              appKey: process.env.OBSERVE_APP_KEY,
              appSecret: process.env.OBSERVE_APP_SECRET ?? '',
              serviceId: 'e-studenti-backend',
          }),
      ]
    : [];

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: databaseConfig,
        }),
        ...observeImports,
        EventsModule,
        UsersModule,
        AuthModule,
        FinanceModule,
        RequestsModule,
        DocumentsModule,
        NotificationsModule,
        ReconciliationModule,
        SeedModule,
    ],
    controllers: [AppController],
})
export class AppModule implements NestModule {
    public configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(AuthMiddleware)
            .forRoutes(
                { path: 'auth/checkUser', method: RequestMethod.GET },
                { path: 'requests', method: RequestMethod.ALL },
                { path: 'requests/*path', method: RequestMethod.ALL },
                { path: 'documents', method: RequestMethod.ALL },
                { path: 'documents/*path', method: RequestMethod.ALL },
                { path: 'reconciliation', method: RequestMethod.ALL },
            );
    }
}
