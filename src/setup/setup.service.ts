import { HttpException, Injectable } from '@nestjs/common';
import { CreateSetupDto } from './dto/create-setup.dto';
import { UpdateSetupDto } from './dto/update-setup.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SetupService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSetupDto) {
    const setup = await this.prisma.setup.create({data});
    if (!setup) {
      throw new HttpException('Erro ao criar o setup', 400);
    }
    return setup;
  }

  async findByUsuario(id_usuario: number) {
    const setups = await this.prisma.setup.findMany({
      where: { id_usuario }
    });
    // Retorna array vazio se não houver setups, sem lançar erro
    return setups;
  }

  async findOne(id: number) {
    const setup = await this.prisma.setup.findUnique({where: {id}});
    if (!setup) {
      throw new HttpException(`Setup com id ${id} não encontrado`, 404);
    }
    return setup;
  }

  async update(id: number, updateSetupDto: UpdateSetupDto) {
    const setup = await this.prisma.setup.findUnique({where: {id}});
    if (!setup) {
      throw new HttpException(`Setup com id ${id} não encontrado`, 404);
    }
    const setupAtualizado = await this.prisma.setup.update({
      where: {id},
      data: updateSetupDto,
    });
    if (!setupAtualizado) {
      throw new HttpException(`Erro ao atualizar o setup com id ${id}`, 400);
    }
    return setupAtualizado;
  }

  async remove(id: number) {
    const setup = await this.prisma.setup.findUnique({where: {id}});
    if (!setup) {
      throw new HttpException(`Setup com id ${id} não encontrado`, 404);
    }
    try{
      await this.prisma.setup.delete({where: {id}});
      return 'Setup deletado com sucesso';
    } catch{
      throw new HttpException(`Erro ao deletar o setup com id ${id}`, 400);
    }
  }
}
