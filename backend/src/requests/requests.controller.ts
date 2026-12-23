import {
    Body,
    Controller,
    Get,
    Headers,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Post,
    Query,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Roles } from '../decorators/roles.decorator.js';
import { AuthGuard } from '../guards/auth.guard.js';
import { UserEntity, UserRole } from '../users/Entity/user.entity.js';
import { CreateRequestDto } from './DTO/create-request.dto.js';
import { ListRequestsDto } from './DTO/list-requests.dto.js';
import { ApproveRequestDto, RejectRequestDto } from './DTO/review-request.dto.js';
import { RequestsService } from './requests.service.js';

@Controller('requests')
@UseGuards(AuthGuard)
export class RequestsController {
    constructor(private readonly requestsService: RequestsService) {}

    @Post()
    @Roles(UserRole.STUDENT)
    public async create(
        @Req() req: Request,
        @Body() body: CreateRequestDto,
        @Headers('idempotency-key') idempotencyKey: string | undefined,
        @Res({ passthrough: true }) res: Response,
    ) {
        const { request, replayed } = await this.requestsService.create(req.user as UserEntity, body, idempotencyKey);
        // 201 per kerkese te re, 200 kur e njejta kerkese u perserit.
        res.status(replayed ? HttpStatus.OK : HttpStatus.CREATED);
        return { ...request, replayed };
    }

    @Get('mine')
    @Roles(UserRole.STUDENT)
    public async findMine(@Req() req: Request) {
        return this.requestsService.findMine((req.user as UserEntity).id);
    }

    @Get()
    @Roles(UserRole.SECRETARY)
    public async findAll(@Query() query: ListRequestsDto) {
        return this.requestsService.findAll(query.status);
    }

    @Post(':id/approve')
    @Roles(UserRole.SECRETARY)
    public async approve(@Param('id', ParseUUIDPipe) id: string, @Body() body: ApproveRequestDto, @Req() req: Request) {
        return this.requestsService.approve(id, body.version, req.user as UserEntity);
    }

    @Post(':id/reject')
    @Roles(UserRole.SECRETARY)
    public async reject(@Param('id', ParseUUIDPipe) id: string, @Body() body: RejectRequestDto, @Req() req: Request) {
        return this.requestsService.reject(id, body.version, body.reason, req.user as UserEntity);
    }
}
