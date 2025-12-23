import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuarioModule } from './usuario/usuario.module';
import { CarroModule } from './carro/carro.module';
import { FotoModule } from './foto/foto.module';
import { SetupModule } from './setup/setup.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [UsuarioModule, CarroModule, FotoModule, SetupModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
