import { Module } from '@nestjs/common';
import { CloudinaryService } from './cloudinary.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryController } from './cloudinary.controller';
import { CloudinaryConfig } from './cloudinary.config';

@Module({
  providers: [CloudinaryService, PrismaService, CloudinaryConfig],
  exports : [CloudinaryService, PrismaService],
  controllers: [CloudinaryController]
})
export class CloudinaryModule {}