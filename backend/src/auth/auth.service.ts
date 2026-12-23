import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { PublicUser, toPublicUser } from '../users/Entity/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './DTO/login.dto.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    public async login(data: LoginDto): Promise<{ user: PublicUser; token: string }> {
        const user = await this.usersService.findByEmail(data.email);
        // E njejta pergjigje per email te gabuar dhe fjalekalim te gabuar.
        if (!user || !(await bcrypt.compare(data.password, user.password))) {
            throw new ErrorHandler('Invalid credentials', HttpStatus.UNAUTHORIZED);
        }
        const token = await this.jwtService.signAsync({ id: user.id });
        return { user: toPublicUser(user), token };
    }
}
