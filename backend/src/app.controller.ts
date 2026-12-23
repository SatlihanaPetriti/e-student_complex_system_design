import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
    @Get()
    public health() {
        return { status: 'ok', service: 'e-studenti-backend' };
    }
}
