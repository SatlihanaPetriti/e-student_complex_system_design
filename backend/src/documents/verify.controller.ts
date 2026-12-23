import { Controller, Get, Param } from '@nestjs/common';
import { DocumentsService } from './documents.service.js';

// Publike, pa login: e perdor kushdo qe skanon QR-ne.
@Controller('verify')
export class VerifyController {
    constructor(private readonly documentsService: DocumentsService) {}

    @Get(':code')
    public async verify(@Param('code') code: string) {
        return this.documentsService.verify(code);
    }
}
