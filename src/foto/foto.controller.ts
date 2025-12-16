import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { FotoService } from './foto.service';
import { CreateFotoDto } from './dto/create-foto.dto';
import { UpdateFotoDto } from './dto/update-foto.dto';
import { ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('foto')
export class FotoController {
  constructor(private readonly fotoService: FotoService) {}

  @Post()
  @ApiOperation({ summary: 'Criar uma nova foto' })
  @ApiBody({ type: CreateFotoDto })
  create(@Body() createFotoDto: CreateFotoDto) {
    return this.fotoService.create(createFotoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas as fotos' })
  findAll() {
    return this.fotoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter uma foto por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id') id: string) {
    return this.fotoService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar uma foto por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateFotoDto })
  update(@Param('id') id: string, @Body() updateFotoDto: UpdateFotoDto) {
    return this.fotoService.update(+id, updateFotoDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deletar uma foto por ID' })
  @ApiParam({ name: 'id', type: Number })
  remove(@Param('id') id: string) {
    return this.fotoService.remove(+id);
  }
}
