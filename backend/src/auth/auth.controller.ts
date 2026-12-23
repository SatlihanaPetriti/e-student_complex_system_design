import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { toPublicUser } from '../users/Entity/user.entity.js';
import type { PublicUser } from '../users/Entity/user.entity.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './DTO/login.dto.js';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly configService: ConfigService,
    ) {}

    private cookieOptions(): CookieOptions {
        const secure = this.configService.get<string>('COOKIE_SECURE') === 'true';
        return { httpOnly: true, secure, sameSite: secure ? 'none' : 'lax' };
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    public async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response): Promise<PublicUser> {
        const { user, token } = await this.authService.login(body);
        response.cookie('jwt', token, this.cookieOptions());
        return user;
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    public logout(@Res({ passthrough: true }) response: Response) {
        response.clearCookie('jwt', this.cookieOptions());
        return { message: 'success' };
    }

    // AuthMiddleware ka vendosur req.user.
    @Get('checkUser')
    public checkUser(@Req() request: Request): PublicUser {
        if (!request.user) {
            throw new ErrorHandler('You are unauthorized', HttpStatus.UNAUTHORIZED);
        }
        return toPublicUser(request.user);
    }
}
