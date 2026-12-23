import { Controller, Get, UseGuards } from '@nestjs/common';
import { Roles } from '../decorators/roles.decorator.js';
import { AuthGuard } from '../guards/auth.guard.js';
import { UserRole } from '../users/Entity/user.entity.js';
import { ReconciliationService } from './reconciliation.service.js';

@Controller('reconciliation')
@UseGuards(AuthGuard)
export class ReconciliationController {
    constructor(private readonly reconciliationService: ReconciliationService) {}

    @Get()
    @Roles(UserRole.SECRETARY)
    public async report() {
        return this.reconciliationService.report();
    }
}
