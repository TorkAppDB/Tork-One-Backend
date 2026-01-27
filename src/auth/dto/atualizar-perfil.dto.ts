import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsEmail } from "class-validator";

export class AtualizarPerfilDto {
  @ApiProperty({description:"Nome do usuário", example:"João Silva"})
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({description:"Email do usuário", example:"joao@email.com"})
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({description:"Email atual do usuário", example:"joao@email.com"})
  @IsEmail()
  @IsNotEmpty()
  emailAtual: string;
}

export class AtualizarSenhaPerfilDto {
  @ApiProperty({description:"Email do usuário", example:"usuario@example.com"})
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({description:"Senha antiga", example:"senha123"})
  @IsString()
  @IsNotEmpty()
  senhaAntiga: string;

  @ApiProperty({description:"Atualizar senha", example:"senha123"})
  @IsString()
  @IsNotEmpty()
  senha: string;

  @ApiProperty({description:"Confirmar senha", example:"senha123"})
  @IsString()
  @IsNotEmpty()
  confirmarSenha: string;
}