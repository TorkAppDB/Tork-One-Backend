import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UploadedFile, UseInterceptors, BadRequestException } from '@nestjs/common';
import { CarroService } from './carro.service';
import { CreateCarroDto } from './dto/create-carro.dto';
import { UpdateCarroDto } from './dto/update-carro.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.authGuard';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('carro')
export class CarroController {
  constructor(private readonly carroService: CarroService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um novo carro com foto opcional' })
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiBody({ type: CreateCarroDto })
  @UseInterceptors(FileInterceptor('foto'))
  async create(
    @Body() createCarroDto: CreateCarroDto,
    @UploadedFile() foto?: Express.Multer.File,
  ) {
    return this.carroService.create(createCarroDto, foto);
  }

  @Get('usuario/meus-carros')
  @ApiOperation({ summary: 'Listar carros de um usuário'})
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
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
  @ApiOperation({ summary: 'Atualizar um carro por ID (com ou sem foto)' })
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateCarroDto })
  @UseInterceptors(FileInterceptor('foto'))
  update(
    @Param('id') id: string,
    @Body() updateCarroDto: UpdateCarroDto,
    @UploadedFile() foto?: Express.Multer.File,
  ) {
    return this.carroService.update(+id, updateCarroDto, foto);
  }

  @Patch(':id/vincular-bluetooth')
  @ApiOperation({ summary: 'Vincular dispositivo Bluetooth ao carro' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiParam({ name: 'id', type: Number })
  vincularBluetooth(
    @Param('id') id: string,
    @Body() vincularBluetoothDto: { endereco: string; nome?: string },
    @Request() req,
  ) {
    return this.carroService.vincularBluetooth(+id, vincularBluetoothDto, req.user.id);
  }

  @Patch(':id/desvincular-bluetooth')
  @ApiOperation({ summary: 'Desvincular dispositivo Bluetooth do carro' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiParam({ name: 'id', type: Number })
  desvincularBluetooth(
    @Param('id') id: string,
    @Body() desvincularBluetoothDto: { endereco: string },
    @Request() req,
  ) {
    return this.carroService.desvincularBluetooth(+id, desvincularBluetoothDto, req.user.id);
  }

  @Get(':id/dispositivos-salvos')
  @ApiOperation({ summary: 'Listar dispositivos Bluetooth salvos de um carro' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiParam({ name: 'id', type: Number })
  findDispositivosSalvos(
    @Param('id') id: string,
    @Request() req,
  ) {
    return this.carroService.findDispositivosSalvos(+id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deletar um carro por ID' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiParam({ name: 'id', type: Number })
  remove(@Param('id') id: string) {
    return this.carroService.remove(+id);
  }

  @Delete(':id/foto')
  @ApiOperation({ summary: 'Remover foto de um carro' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiParam({ name: 'id', type: Number })
  removerFotoCarro(@Param('id') id: string) {
    return this.carroService.removerFotoCarro(+id);
  }
}
