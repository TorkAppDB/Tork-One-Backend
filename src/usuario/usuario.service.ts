import { HttpException, Injectable } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsuarioService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUsuarioDto) {
    const usuario = await this.prisma.usuario.create({data});
    if (!usuario) {
      throw new HttpException('Erro ao criar o usuário', 400);
    }
    return usuario;  
  }

  async findAll() {
    const usuarios = await this.prisma.usuario.findMany();
    if (!usuarios || usuarios.length === 0) {
      throw new HttpException('Nenhum usuário encontrado', 404);
    }
    return usuarios;
  }

  async findOne(id: number) {
    const usuario = await this.prisma.usuario.findUnique({where: {id}});
    if (!usuario) {
      throw new HttpException(`Usuário com id ${id} não encontrado`, 404);
    }
    return usuario;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const usuario = await this.prisma.usuario.findUnique({where: {id}});
    if (!usuario) {
      throw new HttpException(`Usuário com id ${id} não encontrado`, 404);
    }
    const usuarioAtualizado = await this.prisma.usuario.update({
      where: {id},
      data: updateUsuarioDto,
    });
    if (!usuarioAtualizado) {
      throw new HttpException(`Erro ao atualizar o usuário com id ${id}`, 400);
    }
    return usuarioAtualizado;
  }

  async remove(id: number) {
    const usuario = await this.prisma.usuario.findUnique({where: {id}});
    if (!usuario) {
      throw new HttpException(`Usuário com id ${id} não encontrado`, 404);
    }
    try{
      await this.prisma.usuario.delete({where: {id}});
      return 'Usuário deletado com sucesso';
    } catch{
      throw new HttpException(`Erro ao deletar o usuário com id ${id}`, 400);
    }
  }
}
