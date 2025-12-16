import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('usuario')
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Post()
  @ApiOperation({ summary:'Criar um usuario'})
  @ApiBody({ type:CreateUsuarioDto })
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuarioService.create(createUsuarioDto);
  }

  @Get()
  @ApiOperation({summary: 'Listar todos usuarios'})
  findAll() {
    return this.usuarioService.findAll();
  }

  @Get(':id')
  @ApiOperation({summary: 'Buscar usuario pelo id'})
  @ApiParam({ name: 'id', type:Number})
  findOne(@Param('id') id: string) {
    return this.usuarioService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({summary: 'Atualizar um usuario'})
  @ApiParam({name:'id', type:Number})
  @ApiBody({ type:UpdateUsuarioDto})
  update(@Param('id') id: string, @Body() updateUsuarioDto: UpdateUsuarioDto) {
    return this.usuarioService.update(+id, updateUsuarioDto);
  }

  @Delete(':id')
  @ApiOperation({ summary:'Deletar um usuario pelo id'})
  @ApiParam({ name: 'id', type:Number})
  remove(@Param('id') id: string) {
    return this.usuarioService.remove(+id);
  }
}
