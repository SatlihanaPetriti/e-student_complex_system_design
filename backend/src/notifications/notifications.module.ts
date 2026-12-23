import { Module } from '@nestjs/common';
import { EmailService } from './email.service.js';
import { NotificationsConsumer } from './notifications.consumer.js';

@Module({
    providers: [EmailService, NotificationsConsumer],
    exports: [EmailService],
})
export class NotificationsModule {}
