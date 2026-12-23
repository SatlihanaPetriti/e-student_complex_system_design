import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailMessage {
    to: string;
    subject: string;
    html: string;
}

// Pa EMAIL_HOST (zhvillim), email-et shkruhen ne log ne vend qe te dergohen.
// Per testim real perdorni Mailtrap ose Gmail SMTP ne .env.
@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);
    private readonly transporter: nodemailer.Transporter | null;

    constructor(private readonly configService: ConfigService) {
        const host = this.configService.get<string>('EMAIL_HOST');
        this.transporter = host
            ? nodemailer.createTransport({
                  host,
                  port: Number(this.configService.get<string>('EMAIL_PORT') ?? 587),
                  secure: false,
                  auth: {
                      user: this.configService.get<string>('EMAIL_USER'),
                      pass: this.configService.get<string>('EMAIL_PASS'),
                  },
              })
            : null;
    }

    public async send(message: EmailMessage): Promise<void> {
        if (!this.transporter) {
            this.logger.log(`[email i simuluar] te: ${message.to} | ${message.subject}`);
            return;
        }
        await this.transporter.sendMail({
            from: this.configService.get<string>('EMAIL_FROM') ?? 'e-Studenti <no-reply@e-studenti.local>',
            ...message,
        });
    }
}
