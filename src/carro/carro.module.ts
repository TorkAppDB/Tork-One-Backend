import { Module } from '@nestjs/common';
import { CarroService } from './carro.service';
import { CarroController } from './carro.controller';

@Module({
  controllers: [CarroController],
  providers: [CarroService],
})
export class CarroModule {}
