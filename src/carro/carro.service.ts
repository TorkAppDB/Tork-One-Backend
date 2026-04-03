import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import 'multer';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { DesvincularBluetoothDto, DeviceType, VincularBluetoothDto } from './dto/vincular-bluetooth.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Injectable()
export class CarroService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ── Helpers privados ────────────────────────────────────────────────────────

  /** Mapeia DeviceType para os campos do model Carro no Prisma */
  private deviceFields(tipo: DeviceType): {
    endereco: 'endereco_GPEDAL' | 'endereco_PCHIP';
    nome: 'nome_GPEDAL' | 'nome_PCHIP';
  } {
    if (tipo === 'G_PEDAL') return { endereco: 'endereco_GPEDAL', nome: 'nome_GPEDAL' };
    return { endereco: 'endereco_PCHIP', nome: 'nome_PCHIP' };
  }

  // ── CRUD de carro (inalterado) ──────────────────────────────────────────────

  async create(data: CreateCarroDto, foto?: Express.Multer.File) {
    try {
      if (data.modelo_id) {
        const fotoModelo = await this.prisma.fotoModelo.findUnique({
          where: { modelo_id: data.modelo_id },
        });
        if (!fotoModelo) throw new BadRequestException(`Modelo ${data.modelo_id} não encontrado`);

        return this.prisma.carro.create({
          data: { NM_carro: data.NM_carro, id_usuario: data.id_usuario, id_foto_modelo: fotoModelo.id },
          include: { fotoModelo: true, fotoCustomizada: true },
        });
      }

      if (foto) {
        const upload = await this.cloudinaryService.uploadImage(foto, 'carros');
        return this.prisma.carro.create({
          data: {
            NM_carro: data.NM_carro,
            id_usuario: data.id_usuario,
            fotoCustomizada: { create: { url: upload.secure_url, id_cloudinary: upload.public_id } },
          },
          include: { fotoModelo: true, fotoCustomizada: true },
        });
      }

      return this.prisma.carro.create({
        data: { NM_carro: data.NM_carro, id_usuario: data.id_usuario },
        include: { fotoModelo: true, fotoCustomizada: true },
      });
    } catch (error: any) {
      throw new BadRequestException('Erro ao criar o carro: ' + error.message);
    }
  }

  async update(id: number, updateCarroDto: UpdateCarroDto, foto?: Express.Multer.File) {
    try {
      const carro = await this.prisma.carro.findUnique({
        where: { id },
        include: { fotoCustomizada: true, fotoModelo: true },
      });
      if (!carro) throw new HttpException(`Carro com id ${id} não encontrado`, 404);

      if (updateCarroDto.apagarFoto) {
        if (carro.fotoCustomizada) {
          try { await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary); } catch {}
          await this.prisma.fotoCustomizada.delete({ where: { id: carro.fotoCustomizada.id } });
        }
        const { apagarFoto, foto: f, modelo_id, ...rest } = updateCarroDto;
        return this.prisma.carro.update({
          where: { id },
          data: { ...rest, id_foto_modelo: null },
          include: { fotoCustomizada: true, fotoModelo: true },
        });
      }

      if (updateCarroDto.modelo_id) {
        const fotoModelo = await this.prisma.fotoModelo.findUnique({ where: { modelo_id: updateCarroDto.modelo_id } });
        if (!fotoModelo) throw new BadRequestException(`Modelo ${updateCarroDto.modelo_id} não encontrado`);
        if (carro.fotoCustomizada) {
          try { await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary); } catch {}
          await this.prisma.fotoCustomizada.delete({ where: { id: carro.fotoCustomizada.id } });
        }
        const { apagarFoto, foto: f, modelo_id, ...rest } = updateCarroDto;
        return this.prisma.carro.update({
          where: { id },
          data: { ...rest, id_foto_modelo: fotoModelo.id },
          include: { fotoCustomizada: true, fotoModelo: true },
        });
      }

      if (foto) {
        if (carro.fotoCustomizada) {
          try { await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary); } catch {}
          await this.prisma.fotoCustomizada.delete({ where: { id: carro.fotoCustomizada.id } });
        }
        const upload = await this.cloudinaryService.uploadImage(foto, 'carros');
        const { apagarFoto, foto: f, modelo_id, ...rest } = updateCarroDto;
        return this.prisma.carro.update({
          where: { id },
          data: {
            ...rest,
            id_foto_modelo: null,
            fotoCustomizada: { create: { id_cloudinary: upload.public_id, url: upload.secure_url } },
          },
          include: { fotoCustomizada: true, fotoModelo: true },
        });
      }

      const { apagarFoto, foto: f, modelo_id, ...rest } = updateCarroDto;
      return this.prisma.carro.update({
        where: { id },
        data: rest,
        include: { fotoCustomizada: true, fotoModelo: true },
      });
    } catch (error: any) {
      throw new BadRequestException('Erro ao atualizar o carro: ' + error.message);
    }
  }

  async findAll() {
    const carros = await this.prisma.carro.findMany({
      include: { fotoCustomizada: true, fotoModelo: true },
    });
    if (!carros.length) throw new HttpException('Nenhum carro encontrado', 404);
    return carros;
  }

  async findByUsuario(id_usuario: number) {
    return this.prisma.carro.findMany({
      where: { id_usuario },
      include: { fotoCustomizada: true, fotoModelo: true },
    });
  }

  async findOne(id: number) {
    const carro = await this.prisma.carro.findUnique({
      where: { id },
      include: { fotoCustomizada: true, fotoModelo: true },
    });
    if (!carro) throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    return carro;
  }

  // ── BLE: vincular ───────────────────────────────────────────────────────────

  /**
   * Vincula UM dispositivo BLE ao carro, identificado pelo tipoDispositivo.
   * O "endereco" é o id retornado pelo react-native-ble-plx:
   *   - Android → endereço MAC  (ex: "AA:BB:CC:DD:EE:FF")
   *   - iOS     → UUID Core BT  (ex: "XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX")
   */
  async vincularBluetooth(carroId: number, data: VincularBluetoothDto, idUsuarioLogado: number) {
    const carro = await this.prisma.carro.findFirst({
      where: { id: carroId, id_usuario: idUsuarioLogado },
    });
    if (!carro) throw new HttpException(`Carro ${carroId} não encontrado para este usuário`, 404);

    const fields = this.deviceFields(data.tipoDispositivo);

    const carroAtualizado = await this.prisma.carro.update({
      where: { id: carroId },
      data: {
        [fields.endereco]: data.endereco,
        [fields.nome]: data.nome ?? null,
      },
    });

    return {
      message: `Dispositivo ${data.tipoDispositivo} vinculado com sucesso`,
      carro: { id: carroAtualizado.id, NM_carro: carroAtualizado.NM_carro },
      dispositivo: {
        tipo: data.tipoDispositivo,
        id: data.endereco,
        nome: data.nome ?? null,
      },
    };
  }

  // ── BLE: desvincular ────────────────────────────────────────────────────────

  async desvincularBluetooth(
    carroId: number,
    data: DesvincularBluetoothDto,
    idUsuarioLogado: number,
  ) {
    const carro = await this.prisma.carro.findFirst({
      where: { id: carroId, id_usuario: idUsuarioLogado },
    });
    if (!carro) throw new HttpException(`Carro ${carroId} não encontrado para este usuário`, 404);

    const fields = this.deviceFields(data.tipoDispositivo);

    const carroAtualizado = await this.prisma.carro.update({
      where: { id: carroId },
      data: { [fields.endereco]: null, [fields.nome]: null },
    });

    return {
      message: `Dispositivo ${data.tipoDispositivo} desvinculado com sucesso`,
      carro: { id: carroAtualizado.id, NM_carro: carroAtualizado.NM_carro },
      dispositivo: { tipo: data.tipoDispositivo },
    };
  }

  // ── BLE: listar dispositivos salvos ─────────────────────────────────────────

  async findDispositivosSalvos(carroId: number, idUsuarioLogado: number) {
    const carro = await this.prisma.carro.findFirst({
      where: { id: carroId, id_usuario: idUsuarioLogado },
    });
    if (!carro) throw new HttpException(`Carro ${carroId} não encontrado para este usuário`, 404);

    const dispositivos: { tipo: DeviceType; id: string; nome: string | null }[] = [];

    if (carro.endereco_GPEDAL) {
      dispositivos.push({ tipo: 'G_PEDAL', id: carro.endereco_GPEDAL, nome: carro.nome_GPEDAL });
    }
    if (carro.endereco_PCHIP) {
      dispositivos.push({ tipo: 'P_CHIP', id: carro.endereco_PCHIP, nome: carro.nome_PCHIP });
    }

    return {
      message: 'Dispositivos salvos recuperados com sucesso',
      carro: { id: carro.id, NM_carro: carro.NM_carro },
      dispositivos,
    };
  }

  // ── Foto ────────────────────────────────────────────────────────────────────

  async remove(id: number) {
    const carro = await this.prisma.carro.findUnique({ where: { id } });
    if (!carro) throw new HttpException(`Carro com id ${id} não encontrado`, 404);
    try {
      await this.prisma.carro.delete({ where: { id } });
      return 'Carro deletado com sucesso';
    } catch {
      throw new HttpException(`Erro ao deletar o carro com id ${id}`, 400);
    }
  }

  async removerFotoCarro(carroId: number) {
    const carro = await this.prisma.carro.findUnique({
      where: { id: carroId },
      include: { fotoCustomizada: true, fotoModelo: true },
    });
    if (!carro) throw new HttpException(`Carro com id ${carroId} não encontrado`, 404);
    if (!carro.fotoCustomizada && !carro.fotoModelo) {
      throw new HttpException('Carro não possui foto para remover', 400);
    }

    if (carro.fotoCustomizada) {
      try { await this.cloudinaryService.deleteFile(carro.fotoCustomizada.id_cloudinary); } catch (e) {
        console.error('Erro ao deletar foto do Cloudinary:', e);
      }
      await this.prisma.fotoCustomizada.delete({ where: { id: carro.fotoCustomizada.id } });
    }

    await this.prisma.carro.update({ where: { id: carroId }, data: { id_foto_modelo: null } });

    return this.prisma.carro.findUnique({
      where: { id: carroId },
      include: { fotoCustomizada: true, fotoModelo: true },
    });
  }
}