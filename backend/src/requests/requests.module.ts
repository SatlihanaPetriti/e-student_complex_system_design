import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinanceModule } from '../finance/finance.module.js';
import { UsersModule } from '../users/users.module.js';
import { DocumentRequestEntity } from './Entity/document-request.entity.js';
import { RequestsConsumer } from './requests.consumer.js';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([DocumentRequestEntity]), FinanceModule, UsersModule],
    controllers: [RequestsController],
    providers: [RequestsService, RequestsConsumer],
    exports: [RequestsService],
})
export class RequestsModule {}
