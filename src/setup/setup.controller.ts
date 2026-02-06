import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { SetupService } from './setup.service';
import { CreateSetupDto } from './dto/create-setup.dto';
import { UpdateSetupDto } from './dto/update-setup.dto';
import { ApiBody, ApiOperation, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt.authGuard';

@Controller('setup')
export class SetupController {
  constructor(private readonly setupService: SetupService) {}

  @Post() 
  @ApiOperation({ summary: 'Criar um novo setup' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiBody({ type: CreateSetupDto})
  create(@Body() createSetupDto: CreateSetupDto) {
    return this.setupService.create(createSetupDto);
  }

  @Get('usuario/meus-setups')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({summary: 'Buscar setups do usuário logado'})
  findByUsuarioLogado(@Request() req) {
    return this.setupService.findByUsuario(req.user.id);
  }

  @Get(':id')
  @ApiOperation({summary: 'Buscar setup pelo id'})
  @ApiParam({ name: 'id', type:Number})
  findOne(@Param('id') id: string) {
    return this.setupService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({summary: 'Atualizar um setup'})
  @ApiParam({name:'id', type:Number})
  @ApiBody({ type:UpdateSetupDto})
  update(@Param('id') id: string, @Body() updateSetupDto: UpdateSetupDto) {
    return this.setupService.update(+id, updateSetupDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary:'Deletar um setup pelo id'})
  @ApiParam({ name: 'id', type:Number})
  remove(@Param('id') id: string) {
    return this.setupService.remove(+id);
  }
}
