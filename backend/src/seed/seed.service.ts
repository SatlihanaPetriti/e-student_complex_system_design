import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { FinanceService } from '../finance/finance.service.js';
import { UserRole } from '../users/Entity/user.entity.js';
import { UsersService } from '../users/users.service.js';

export const DEMO_PASSWORD = 'test123';

const DEMO_USERS = [
    { name: 'Arta', lastname: 'Hoxha', email: 'arta@student.edu.al', role: UserRole.STUDENT, hasDebts: false },
    { name: 'Blerim', lastname: 'Kola', email: 'blerim@student.edu.al', role: UserRole.STUDENT, hasDebts: true },
    { name: 'Klea', lastname: 'Dervishi', email: 'klea@student.edu.al', role: UserRole.STUDENT, hasDebts: false },
    { name: 'Sekretaria', lastname: 'Nje', email: 'sekretaria1@uni.edu.al', role: UserRole.SECRETARY, hasDebts: false },
    { name: 'Sekretaria', lastname: 'Dy', email: 'sekretaria2@uni.edu.al', role: UserRole.SECRETARY, hasDebts: false },
];

// Te dhenat testuese: krijohen vetem kur tabela e perdoruesve eshte bosh.
@Injectable()
export class SeedService implements OnApplicationBootstrap {
    private readonly logger = new Logger(SeedService.name);

    constructor(
        private readonly usersService: UsersService,
        private readonly financeService: FinanceService,
        private readonly configService: ConfigService,
    ) {}

    public async onApplicationBootstrap(): Promise<void> {
        if (this.configService.get<string>('SEED_DEMO_DATA') === 'false') return;
        if ((await this.usersService.count()) > 0) return;

        const password = await bcrypt.hash(DEMO_PASSWORD, 10);
        for (const { hasDebts, ...data } of DEMO_USERS) {
            const user = await this.usersService.create({ ...data, password });
            if (user.role === UserRole.STUDENT) await this.financeService.setDebts(user.id, hasDebts);
        }
        this.logger.log(`U krijuan ${DEMO_USERS.length} perdorues testues (fjalekalimi: ${DEMO_PASSWORD})`);
    }
}
