import { Module } from '@nestjs/common';
import { CarroService } from './carro.service';
import { CarroController } from './carro.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [CarroController],
  imports: [PrismaModule],
  providers: [CarroService, PrismaService],
})
export class CarroModule {}
