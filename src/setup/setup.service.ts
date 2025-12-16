import { Injectable } from '@nestjs/common';
import { CreateSetupDto } from './dto/create-setup.dto';
import { UpdateSetupDto } from './dto/update-setup.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SetupService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSetupDto) {
    const setup = await this.prisma.setup.create({data});
    return setup;
  }

  async findAll() {
    const setups = await this.prisma.setup.findMany();
    return setups;
  }

  async findOne(id: number) {
    const setup = await this.prisma.setup.findUnique({where: {id}});
    return setup;
  }

  async update(id: number, updateSetupDto: UpdateSetupDto) {
    const setup = await this.prisma.setup.update({
      where: { id },
      data: updateSetupDto,
    });
    return setup;
  }

  async remove(id: number) {
    await this.prisma.setup.delete({where: {id}});
    return "Setup deletado com sucesso";
  }
}
