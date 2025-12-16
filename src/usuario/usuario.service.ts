import { Injectable } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsuarioService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUsuarioDto) {
    const usuario = await this.prisma.usuario.create({data});
    return usuario;  
  }

  async findAll() {
    const usuarios = await this.prisma.usuario.findMany();
    return usuarios;
  }

  async findOne(id: number) {
    const usuario = await this.prisma.usuario.findUnique({where: {id}});
    return usuario;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const usuarioAtualizado = await this.prisma.usuario.update({
      where: {id},
      data: updateUsuarioDto,
    });
    return usuarioAtualizado;
  }

  async remove(id: number) {
    await this.prisma.usuario.delete({where: {id}});
    return 'Usuário deletado com sucesso';
  }
}
