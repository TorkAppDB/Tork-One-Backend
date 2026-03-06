import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class EnviarTokenDto {
  @ApiProperty({ description: 'Email do usuário que esqueceu a senha' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class ValidarTokenDto {
  @ApiProperty({ description: 'Email do usuário que esqueceu a senha' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'Token de recuperação enviado por email' })
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class NovaSenhaDto {
  @ApiProperty({description:"Atualizar senha", example:"senha123"})
  @IsString()
  @IsNotEmpty()
  senha: string;

  @ApiProperty({description:"Confirmar senha", example:"senha123"})
  @IsString()
  @IsNotEmpty()
  confirmarSenha: string;
}