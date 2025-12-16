import { Injectable } from '@nestjs/common';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CarroService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCarroDto) {
    const carroCriado = await this.prisma.carro.create({data})
    return carroCriado;
  }

  async findAll() {
    const carros = await this.prisma.carro.findMany();
    return carros;
  }
  //BY ID
  async findOne(id: number) {
    const carro = await this.prisma.carro.findUnique({ where: {id} });
    return carro;
  }

  async update(id: number, updateCarroDto: UpdateCarroDto) {
    const carroAtualizado = await this.prisma.carro.update({
      where: {id},
      data: updateCarroDto,
    });
    return carroAtualizado;
  }

  async remove(id: number) {
    await this.prisma.carro.delete({ where: {id} });
    return "Carro deletado com sucesso";
  }
}
