import { Module } from '@nestjs/common';
import { MailService } from './mail.service';

@Module({
  providers: [MailService],
  exports: [MailService], // <--- Isso permite que outros módulos usem o MailService
})
export class MailModule {}