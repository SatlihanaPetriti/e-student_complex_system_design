import { Module } from '@nestjs/common';
import { FinanceModule } from '../finance/finance.module.js';
import { UsersModule } from '../users/users.module.js';
import { SeedService } from './seed.service.js';

@Module({
    imports: [UsersModule, FinanceModule],
    providers: [SeedService],
})
export class SeedModule {}
