import { Module } from '@nestjs/common';
import { FotoService } from './foto.service';
import { FotoController } from './foto.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [FotoController],
  providers: [FotoService, PrismaService],
})
export class FotoModule {}
