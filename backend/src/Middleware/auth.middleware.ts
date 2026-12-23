import { HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Request, Response } from 'express';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
    constructor(
        private readonly jwtService: JwtService,
        private readonly usersService: UsersService,
    ) {}

    public async use(req: Request, _res: Response, next: NextFunction) {
        const token: string | undefined = req.cookies?.jwt;
        if (!token) {
            throw new ErrorHandler('No token provided', HttpStatus.UNAUTHORIZED);
        }

        let payload: { id: number };
        try {
            payload = await this.jwtService.verifyAsync<{ id: number }>(token);
        } catch {
            throw new ErrorHandler('Invalid or expired token', HttpStatus.UNAUTHORIZED);
        }

        const user = await this.usersService.findById(payload.id);
        if (!user) {
            throw new ErrorHandler('User not found', HttpStatus.UNAUTHORIZED);
        }
        req.user = user;
        next();
    }
}
