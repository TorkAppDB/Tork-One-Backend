import { BadRequestException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from 'src/generated/prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuarioService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUsuarioDto) {
    const hashedPassword = await bcrypt.hash(data.hash_senha, 10);
    const usuario = await this.prisma.usuario.create({
      data: {
        ...data,
        hash_senha: hashedPassword,
      },
    });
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

  async findByEmail(email: string) {
    const user = await this.prisma.usuario.findUnique({ 
      where : {email: email}
    });
    return user
  }
  
  async findByResetToken(token: string) {
    try {
      return await this.prisma.usuario.findFirst({
        where: {
            token_esqueci_senha: token,
        } as Prisma.UsuarioWhereInput,
      });
    } catch (error) {
    throw new BadRequestException('Erro ao buscar token de reset: ' + error.message);
    }
  }

  async updatePassword(userId: number, hashedPassword: string, hashed: boolean = true) {
    try {
      if (!hashed){
          hashedPassword = await bcrypt.hash(hashedPassword, 10);
      }
      return await this.prisma.usuario.update({
          where: { id: userId },
              data: {
                  hash_senha: hashedPassword,
                  token_esqueci_senha: '',
          } as Prisma.UsuarioUpdateInput,
      });
    } catch (error) {
      throw new BadRequestException('Erro ao atualizar senha: ' + error.message);
    }
  }


  async saveResetToken(userId: number, token: string) {
    try {
      return await this.prisma.usuario.update({
        where: { id: userId },
        data: {
            token_esqueci_senha: token,
        } as Prisma.UsuarioUpdateInput,
      });
    } catch (error) {
      throw new BadRequestException('Erro ao salvar token de reset: ' + error.message);
    }
  }
  
  async findAndValidatePassword(email: string, senhaAntiga: string) {
    try {
      if (!senhaAntiga) {
        throw new BadRequestException('Senha antiga não fornecida.');
      }

      const usuario = await this.prisma.usuario.findUnique({
        where: { email: email },
      });

      if (!usuario || !usuario.hash_senha) {
        return null;
      }

      const senhaValida = await bcrypt.compare(senhaAntiga, usuario.hash_senha);
      
      if (!senhaValida) {
        return null;
      }

      return usuario;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async updateProfile(userId: number, nome: string, email: string) {
    try {
      // Verifica se o email já está sendo usado por outro usuário
      const emailExists = await this.prisma.usuario.findFirst({
        where: {
          email: email,
          NOT: {
            id: userId,
          },
        },
      });

      if (emailExists) {
        throw new BadRequestException('Este email já está sendo usado por outro usuário.');
      }

      return await this.prisma.usuario.update({
        where: { id: userId },
        data: {
          NM_cliente: nome,
          email: email,
        } as Prisma.UsuarioUpdateInput,
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Erro ao atualizar perfil: ' + error.message);
    }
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
      await this.prisma.$transaction([
        this.prisma.setup.deleteMany({ where: { id_usuario: id } }),
        this.prisma.carro.deleteMany({ where: { id_usuario: id } }),
        this.prisma.usuario.delete({ where: { id } }),
      ]);
      return 'Usuário deletado com sucesso';
    } catch{
      throw new HttpException(`Erro ao deletar o usuário com id ${id}`, 400);
    }
  }
}
