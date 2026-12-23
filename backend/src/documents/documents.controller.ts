import { Controller, Get, Param, ParseIntPipe, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Roles } from '../decorators/roles.decorator.js';
import { AuthGuard } from '../guards/auth.guard.js';
import { UserEntity, UserRole } from '../users/Entity/user.entity.js';
import { DocumentsService } from './documents.service.js';
import { PdfService } from './pdf.service.js';

@Controller('documents')
@UseGuards(AuthGuard)
export class DocumentsController {
    constructor(
        private readonly documentsService: DocumentsService,
        private readonly pdfService: PdfService,
    ) {}

    @Get('mine')
    @Roles(UserRole.STUDENT)
    public async findMine(@Req() req: Request) {
        return this.documentsService.findMine((req.user as UserEntity).id);
    }

    @Get(':id/pdf')
    public async downloadPdf(@Param('id', ParseIntPipe) id: number, @Req() req: Request, @Res() res: Response) {
        const document = await this.documentsService.findForUser(id, req.user as UserEntity);
        const pdf = await this.pdfService.render(document);
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${document.code}.pdf"`,
            'Content-Length': pdf.length,
        });
        res.end(pdf);
    }
}
