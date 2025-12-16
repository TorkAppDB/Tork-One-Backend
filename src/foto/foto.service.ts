import { Injectable } from '@nestjs/common';
import { CreateFotoDto } from './dto/create-foto.dto';
import { UpdateFotoDto } from './dto/update-foto.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FotoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateFotoDto) {
    const fotoCriada = await this.prisma.foto.create({data});
    return fotoCriada;
  }

  async findAll() {
    const fotos = await this.prisma.foto.findMany();
    return fotos;
  }

  async findOne(id: number) {
    const foto = await this.prisma.foto.findUnique({where: {id}});
    return foto;
  }

  async update(id: number, updateFotoDto: UpdateFotoDto) {
    const fotoAtualizada = await this.prisma.foto.update({
      where: {id},
      data: updateFotoDto,
    });
    return fotoAtualizada;
  }

  async remove(id: number) {
    await this.prisma.foto.delete({where: {id}});
    return {message: `Foto de ID ${id} removida com sucesso.`};
  }
}
