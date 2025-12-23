import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CarroService } from './carro.service';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('carro')
export class CarroController {
  constructor(private readonly carroService: CarroService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um novo carro' })
  @ApiBody({ type: CreateCarroDto })
  create(@Body() createCarroDto: CreateCarroDto) {
    return this.carroService.create(createCarroDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os carros' })
  findAll() {
    return this.carroService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter um carro por ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id') id: string) {
    return this.carroService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um carro por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateCarroDto })
  update(@Param('id') id: string, @Body() updateCarroDto: UpdateCarroDto) {
    return this.carroService.update(+id, updateCarroDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deletar um carro por ID' })
  @ApiParam({ name: 'id', type: Number })
  remove(@Param('id') id: string) {
    return this.carroService.remove(+id);
  }
}
