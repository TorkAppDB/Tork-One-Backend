import { HttpException, Injectable } from '@nestjs/common';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CarroService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCarroDto) {
    const carroCriado = await this.prisma.carro.create({data})
    if (!carroCriado) {
      throw new HttpException('Erro ao criar o carro', 400);
    }
    return carroCriado;
  }

  async findAll() {
    const carros = await this.prisma.carro.findMany();
    if (!carros || carros.length === 0) {
      throw new HttpException('Nenhum carro encontrado', 404);
    }
    return carros;
  }

  async findByUsuario(id_usuario: number) {
    const carros = await this.prisma.carro.findMany({ where: { id_usuario } });
    return carros; // Retorna array vazio se não houver carros, sem lançar erro
  }
  
  //BY ID
  async findOne(id: number) {
    const carro = await this.prisma.carro.findUnique({ where: {id} });
    if (!carro) {
      throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    }
    return carro;
  }

  async update(id: number, updateCarroDto: UpdateCarroDto) {
    const carro = await this.prisma.carro.findUnique({where: {id}});
    if (!carro) {
      throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    }
    const carroAtualizado = await this.prisma.carro.update({
      where: {id},
      data: updateCarroDto,
    });
    if (!carroAtualizado) {
      throw new HttpException(`Erro ao atualizar o carro com id ${id}`, 400);
    }
    return carroAtualizado;
  }

  async remove(id: number) {
    const carro = await this.prisma.carro.findUnique({where: {id}});
    if (!carro) {
      throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    }
    try{
      await this.prisma.carro.delete({where: {id}});
      return 'Carro deletado com sucesso';
    } catch{
      throw new HttpException(`Erro ao deletar o carro com id ${id}`, 400);
    }
  }
}
