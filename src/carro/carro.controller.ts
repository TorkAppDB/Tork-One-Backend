import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { CarroService } from './carro.service';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.authGuard';

@Controller('carro')
export class CarroController {
  constructor(private readonly carroService: CarroService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um novo carro' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: CreateCarroDto })
  create(@Body() createCarroDto: CreateCarroDto) {
    return this.carroService.create(createCarroDto);
  }

  @Get('usuario/meus-carros')
  @ApiOperation({ summary: 'Listar carros de um usuário' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  findByUsuarioLogado(@Request() req) {
    return this.carroService.findByUsuario(req.user.id);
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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateCarroDto })
  update(@Param('id') id: string, @Body() updateCarroDto: UpdateCarroDto) {
    return this.carroService.update(+id, updateCarroDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deletar um carro por ID' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  remove(@Param('id') id: string) {
    return this.carroService.remove(+id);
  }
}
