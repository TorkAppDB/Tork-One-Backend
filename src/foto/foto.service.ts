import { HttpException, Injectable } from '@nestjs/common';
import { CreateFotoDto } from './dto/create-foto.dto';
import { UpdateFotoDto } from './dto/update-foto.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FotoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateFotoDto) {
    const fotoCriada = await this.prisma.foto.create({data});
    if (!fotoCriada) {
      throw new HttpException('Erro ao criar a foto', 400);
    }
    return fotoCriada;
  }

  async findAll() {
    const fotos = await this.prisma.foto.findMany();
    if (!fotos || fotos.length === 0) {
      throw new HttpException('Nenhuma foto encontrada', 404);
    }
    return fotos;
  }

  async findOne(id: number) {
    const foto = await this.prisma.foto.findUnique({where: {id}});
    if (!foto) {
      throw new HttpException(`Foto com id ${id} não encontrada`, 404);
    }
    return foto;
  }

  async update(id: number, updateFotoDto: UpdateFotoDto) {
    const foto = await this.prisma.foto.findUnique({where: {id}});
    if (!foto) {
      throw new HttpException(`Foto com id ${id} não encontrada`, 404);
    }
    const fotoAtualizada = await this.prisma.foto.update({
      where: {id},
      data: updateFotoDto,
    });
    if (!fotoAtualizada) {
      throw new HttpException(`Erro ao atualizar a foto com id ${id}`, 400);
    }
    return fotoAtualizada;
  }

  async remove(id: number) {
    const foto = await this.prisma.foto.findUnique({where: {id}});
    if (!foto) {
      throw new HttpException(`Foto com id ${id} não encontrada`, 404);
    }
    try{
      await this.prisma.foto.delete({where: {id}});
      return 'Foto deletada com sucesso';
    } catch{
      throw new HttpException(`Erro ao deletar a foto com id ${id}`, 400);
    }

  }
}
