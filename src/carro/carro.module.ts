import { Module } from '@nestjs/common';
import { CarroService } from './carro.service';
import { CarroController } from './carro.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [CarroController],
  providers: [CarroService, PrismaService],
})
export class CarroModule {}
