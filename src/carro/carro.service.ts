import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import 'multer';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { VincularBluetoothDto } from './dto/vincular-bluetooth.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Injectable()
export class CarroService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService
  ) {}

  async create(data: CreateCarroDto, foto?: Express.Multer.File) {
    try {
      // Caso 1: Usuário selecionou modelo pré-definido
      if (data.modelo_id) {
        // Verificar se modelo existe
        const fotoModelo = await this.prisma.fotoModelo.findUnique({
          where: { modelo_id: data.modelo_id }
        });

        if (!fotoModelo) {
          throw new BadRequestException(`Modelo ${data.modelo_id} não encontrado`);
        }

        // Criar carro com referência ao modelo (SEM upload!)
        const carroCriado = await this.prisma.carro.create({
          data: {
            NM_carro: data.NM_carro,
            id_usuario: data.id_usuario,
            id_foto_modelo: fotoModelo.id,
          },
          include: {
            fotoModelo: true,
            fotoCustomizada: true,
          }
        });

        return carroCriado;
      }

      // Caso 2: Usuário fez upload de foto customizada
      if (foto) {
        const uploadResult = await this.cloudinaryService.uploadImage(foto, 'carros');
        
        const carroCriado = await this.prisma.carro.create({
          data: {
            NM_carro: data.NM_carro,
            id_usuario: data.id_usuario,
            fotoCustomizada: {
              create: {
                url: uploadResult.secure_url,
                id_cloudinary: uploadResult.public_id,
              }
            }
          },
          include: {
            fotoModelo: true,
            fotoCustomizada: true,
          }
        });

        return carroCriado;
      }

      // Caso 3: Sem foto
      const carroCriado = await this.prisma.carro.create({
        data: {
          NM_carro: data.NM_carro,
          id_usuario: data.id_usuario,
        },
        include: {
          fotoModelo: true,
          fotoCustomizada: true,
        }
      });

      return carroCriado;
    } catch (error: any) {
      throw new BadRequestException('Erro ao criar o carro: ' + error.message);
    }   
  }

  async update(id: number, updateCarroDto: UpdateCarroDto, foto?: Express.Multer.File) {
    try{
      const carro = await this.prisma.carro.findUnique({
        where: {id},
        include: { 
          fotoCustomizada: true,
          fotoModelo: true,
        }
      });

      if (!carro) {
        throw new HttpException(`Carro com id ${id} não encontrado`, 404);
      }

      // Caso 1: Remover foto atual
      if (updateCarroDto.apagarFoto) {
        // Se tinha foto customizada, deletar do Cloudinary
        if (carro.fotoCustomizada) {
          try {
            await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary);
          } catch (cloudinaryError) {
            console.warn('Erro ao deletar foto do Cloudinary:', cloudinaryError);
          }
          await this.prisma.fotoCustomizada.delete({ 
            where: { id: carro.fotoCustomizada.id } 
          });
        }
        
        // Remover campos de foto do DTO
        const { apagarFoto, foto: fotoField, modelo_id, ...dadosSemFlag } = updateCarroDto;
        
        const carroAtualizado = await this.prisma.carro.update({
          where: {id},
          data: {
            ...dadosSemFlag,
            id_foto_modelo: null,
          },
          include: { 
            fotoCustomizada: true,
            fotoModelo: true,
          }
        });
        return carroAtualizado;
      }

      // Caso 2: Trocar para modelo pré-definido
      if (updateCarroDto.modelo_id) {
        // Verificar se modelo existe
        const fotoModelo = await this.prisma.fotoModelo.findUnique({
          where: { modelo_id: updateCarroDto.modelo_id }
        });

        if (!fotoModelo) {
          throw new BadRequestException(`Modelo ${updateCarroDto.modelo_id} não encontrado`);
        }

        // Deletar foto customizada antiga se existir
        if (carro.fotoCustomizada) {
          try {
            await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary);
          } catch (cloudinaryError) {
            console.warn('Erro ao deletar foto antiga do Cloudinary:', cloudinaryError);
          }
          await this.prisma.fotoCustomizada.delete({ 
            where: { id: carro.fotoCustomizada.id } 
          });
        }

        const { apagarFoto, foto: fotoField, modelo_id, ...dadosSemFlag } = updateCarroDto;
        
        const carroAtualizado = await this.prisma.carro.update({
          where: {id},
          data: {
            ...dadosSemFlag,
            id_foto_modelo: fotoModelo.id,
          },
          include: { 
            fotoCustomizada: true,
            fotoModelo: true,
          }
        });
        return carroAtualizado;
      }

      // Caso 3: Upload de nova foto customizada
      if (foto) {
        // Deletar foto customizada antiga se existir
        if (carro.fotoCustomizada) {
          try {
            await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary);
          } catch (cloudinaryError) {
            console.warn('Erro ao deletar foto antiga do Cloudinary:', cloudinaryError);
          }
          await this.prisma.fotoCustomizada.delete({ 
            where: { id: carro.fotoCustomizada.id } 
          });
        }

        const uploadResult = await this.cloudinaryService.uploadImage(foto, 'carros');
        const { apagarFoto, foto: fotoField, modelo_id, ...dadosSemFlag } = updateCarroDto;
        
        const carroAtualizado = await this.prisma.carro.update({
          where: {id},
          data: {
            ...dadosSemFlag,
            id_foto_modelo: null,
            fotoCustomizada: {
              create: {
                id_cloudinary: uploadResult.public_id,
                url: uploadResult.secure_url,
              }
            }
          },
          include: { 
            fotoCustomizada: true,
            fotoModelo: true,
          }
        });
        return carroAtualizado;
      }

      // Caso 4: Atualizar apenas dados do carro, sem mexer em foto
      const { apagarFoto, foto: fotoField, modelo_id, ...dadosSemFlag } = updateCarroDto;
      const carroAtualizado = await this.prisma.carro.update({
        where: {id},
        data: dadosSemFlag,
        include: { 
          fotoCustomizada: true,
          fotoModelo: true,
        }
      });
      return carroAtualizado;
    } catch (error: any) {
      console.error('Erro ao atualizar o carro:', error);
      throw new BadRequestException('Erro ao atualizar o carro: ' + error.message);
    }
  }

  async findAll() {
    const carros = await this.prisma.carro.findMany({
      include: { 
        fotoCustomizada: true,
        fotoModelo: true,
      }
    });
    if (!carros || carros.length === 0) {
      throw new HttpException('Nenhum carro encontrado', 404);
    }
    return carros;
  }

  async findByUsuario(id_usuario: number) {
    const carros = await this.prisma.carro.findMany({ 
      where: { id_usuario },
      include: { 
        fotoCustomizada: true,
        fotoModelo: true,
      }
    });
    return carros; // Retorna array vazio se não houver carros, sem lançar erro
  }
  
  //BY ID
  async findOne(id: number) {
    const carro = await this.prisma.carro.findUnique({ 
      where: {id},
      include: { 
        fotoCustomizada: true,
        fotoModelo: true,
      }
    });
    if (!carro) {
      throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    }
    return carro;
  }

  async vincularBluetooth(carroId: number, data: VincularBluetoothDto, idUsuarioLogado: number) {
    const carro = await this.prisma.carro.findFirst({
      where: {
        id: carroId,
        id_usuario: idUsuarioLogado,
      },
    });

    if (!carro) {
      throw new HttpException(`Carro com id ${carroId} não encontrado para este usuário`, 404);
    }

    const carroAtualizado = await this.prisma.carro.update({
      where: { id: carroId },
      data: {
        endereco_bluetooth: data.endereco,
        nome_bluetooth: data.nome ?? null,
      },
    });

    return {
      message: 'Dispositivo Bluetooth vinculado com sucesso',
      carro: {
        id: carroAtualizado.id,
        NM_carro: carroAtualizado.NM_carro,
      },
      dispositivo: {
        id: carroAtualizado.endereco_bluetooth,
        nome: carroAtualizado.nome_bluetooth,
      },
    };
  }

  async desvincularBluetooth(carroId: number, data: { endereco: string }, idUsuarioLogado: number) {
    const carro = await this.prisma.carro.findFirst({
      where: {
        id: carroId,
        id_usuario: idUsuarioLogado,
      },
    });

    if (!carro) {
      throw new HttpException(`Carro com id ${carroId} não encontrado para este usuário`, 404);
    }

    if (!data?.endereco) {
      throw new BadRequestException('Endereco do dispositivo é obrigatório para desvincular');
    }

    // Opcional: Você pode checar se o endereço que estão tentando desvincular é o mesmo
    // if (carro.endereco_bluetooth !== data.endereco) throw new BadRequestException...

    const carroAtualizado = await this.prisma.carro.update({
      where: { id: carroId },
      data: {
        endereco_bluetooth: null,
        nome_bluetooth: null,
      },
    });

    return {
      message: 'Dispositivo Bluetooth desvinculado com sucesso',
      carro: {
        id: carroAtualizado.id,
        NM_carro: carroAtualizado.NM_carro,
      },
      dispositivo: {
        id: data.endereco,
      },
    };
  }

  async findDispositivosSalvos(carroId: number, idUsuarioLogado: number) {
    const carro = await this.prisma.carro.findFirst({
      where: {
        id: carroId,
        id_usuario: idUsuarioLogado,
      },
    });

    if (!carro) {
      throw new HttpException(`Carro com id ${carroId} não encontrado para este usuário`, 404);
    }

    const dispositivos = carro.endereco_bluetooth ? [
      {
        id: carro.endereco_bluetooth,
        nome: carro.nome_bluetooth,
      }
    ] : [];

    return {
      message: 'Dispositivos salvos recuperados com sucesso',
      carro: {
        id: carro.id,
        NM_carro: carro.NM_carro,
      },
      dispositivos,
    };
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


  async removerFotoCarro(carroId: number) {
    const carro = await this.prisma.carro.findUnique({ 
      where: { id: carroId },
      include: { 
        fotoCustomizada: true,
        fotoModelo: true,
      }
    });
    
    if (!carro) {
      throw new HttpException(`Carro com id ${carroId} não encontrado`, 404);
    }

    if (!carro.fotoCustomizada && !carro.fotoModelo) {
      throw new HttpException(`Carro não possui foto para remover`, 400);
    }

    // Se tem foto customizada, deletar do Cloudinary
    if (carro.fotoCustomizada) {
      try {
        await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary);
      } catch (error) {
        console.error('Erro ao deletar foto do Cloudinary:', error);
      }
      await this.prisma.fotoCustomizada.delete({ 
        where: { id: carro.fotoCustomizada.id } 
      });
    }

    // Atualizar carro removendo referências às fotos
    await this.prisma.carro.update({
      where: { id: carroId },
      data: {
        id_foto_modelo: null,
      }
    });

    // Retorna o carro atualizado sem foto
    return this.prisma.carro.findUnique({
      where: { id: carroId },
      include: { 
        fotoCustomizada: true,
        fotoModelo: true,
      },
    });
  }
}
