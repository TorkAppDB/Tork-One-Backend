import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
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
      let fotoData;

      if (foto) {
        const uploadResult = await this.cloudinaryService.uploadImage(foto, 'carros');
        fotoData = {
          url :uploadResult.secure_url,
          id_cloudinary: uploadResult.public_id,
          tipo_origem: data.tipo_origem || 'customizada', // Default: customizada
          modelo_id: data.modelo_id || null,
        };
      }

      // Cria o carro primeiro
      const carroCriado = await this.prisma.carro.create({
        data: {
          NM_carro: data.NM_carro,
          id_usuario: data.id_usuario,
          foto: fotoData ? {
            create: fotoData
          } : undefined,
        },
      });

      return carroCriado;
    } catch (error) {
      throw new BadRequestException('Erro ao criar o carro: ' + error.message);
    }   
  }

  async update(id: number, updateCarroDto: UpdateCarroDto, foto?: Express.Multer.File) {
    try{
      const carro = await this.prisma.carro.findUnique({
        where: {id},
        include: { foto: true }
      });

      if (!carro) {
        throw new HttpException(`Carro com id ${id} não encontrado`, 404);
      }

      // Se a flag apagarFoto for true, remove a foto
      if (updateCarroDto.apagarFoto && carro.foto) {
        try{
          await this.cloudinaryService.deleteFile(carro.foto.id_cloudinary);
        } catch (cloudinaryError) {
          console.warn('Erro ao deletar foto do Cloudinary:', cloudinaryError);
        }
        await this.prisma.foto.delete({ where: { id_carro: id } });
        
        // Remove apagarFoto, foto e metadados da foto do DTO
        const { apagarFoto, foto, tipo_origem, modelo_id, ...dadosSemFlag } = updateCarroDto;
        
        const carroAtualizado = await this.prisma.carro.update({
          where: {id},
          data: dadosSemFlag,
          include: { foto: true }
        });
        return carroAtualizado;
      }

      //apagando a foto antiga se houver uma nova foto
      if (carro.foto && foto) {
        try{
          await this.cloudinaryService.deleteFile(carro.foto.id_cloudinary);
        } catch (cloudinaryError) {
          console.warn('Erro ao deletar foto antiga do Cloudinary:', cloudinaryError);
        }
        
        await this.prisma.foto.delete({ where: { id_carro: id } });
      }

      //fazendo upload da nova foto
      if (foto) {
        const uploadResult = await this.cloudinaryService.uploadImage(foto, 'carros');
        const { apagarFoto, foto: fotoField, tipo_origem, modelo_id, ...dadosSemFlag } = updateCarroDto;
        const carroAtualizado = await this.prisma.carro.update({
          where: {id},
          data: {
            ...dadosSemFlag,
            foto: {
              create: {
                id_cloudinary: uploadResult.public_id,
                url: uploadResult.secure_url,
                tipo_origem: updateCarroDto.tipo_origem || 'customizada',
                modelo_id: updateCarroDto.modelo_id || null,
              }
            }
          },
          include: { foto: true }
        });
        return carroAtualizado;
      } else {
        // Atualiza apenas os dados do carro, sem foto
        const { apagarFoto, foto, tipo_origem, modelo_id, ...dadosSemFlag } = updateCarroDto;
        const carroAtualizado = await this.prisma.carro.update({
          where: {id},
          data: dadosSemFlag,
          include: { foto: true }
        });
        return carroAtualizado;
      }
    } catch (error) {
      console.error('Erro ao atualizar o carro:', error);
      throw new BadRequestException('Erro ao atualizar o carro: ' + error.message);
    }
  }

  async findAll() {
    const carros = await this.prisma.carro.findMany({
      include: { foto: true }
    });
    if (!carros || carros.length === 0) {
      throw new HttpException('Nenhum carro encontrado', 404);
    }
    return carros;
  }

  async findByUsuario(id_usuario: number) {
    const carros = await this.prisma.carro.findMany({ 
      where: { id_usuario },
      include: { foto: true }
    });
    return carros; // Retorna array vazio se não houver carros, sem lançar erro
  }
  
  //BY ID
  async findOne(id: number) {
    const carro = await this.prisma.carro.findUnique({ 
      where: {id},
      include: { foto: true }
    });
    if (!carro) {
      throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    }
    return carro;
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
      include: { foto: true }
    });
    
    if (!carro) {
      throw new HttpException(`Carro com id ${carroId} não encontrado`, 404);
    }

    if (!carro.foto) {
      throw new HttpException(`Carro não possui foto para remover`, 400);
    }

    // Deleta do Cloudinary
    try {
      await this.cloudinaryService.deleteFile(carro.foto.id_cloudinary);
    } catch (error) {
      console.error('Erro ao deletar foto do Cloudinary:', error);
    }

    // Deleta do banco (automaticamente remove a relação)
    await this.prisma.foto.delete({ where: { id: carro.foto.id } });

    // Retorna o carro atualizado sem foto
    return this.prisma.carro.findUnique({
      where: { id: carroId },
      include: { foto: true },
    });
  }
}
