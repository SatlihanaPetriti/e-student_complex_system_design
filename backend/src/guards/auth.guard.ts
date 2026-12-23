import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { UserRole } from '../users/Entity/user.entity.js';

// AuthMiddleware vendos req.user; ky guard kontrollon vetem rolin.
@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    public canActivate(context: ExecutionContext): boolean {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) return true;

        const request = context.switchToHttp().getRequest<Request>();
        const user = request.user;
        if (!user) {
            throw new ErrorHandler('You are unauthorized', HttpStatus.UNAUTHORIZED);
        }

        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles || requiredRoles.length === 0) return true;

        if (!requiredRoles.includes(user.role)) {
            throw new ErrorHandler('Access denied', HttpStatus.FORBIDDEN);
        }
        return true;
    }
}
