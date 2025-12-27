import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// DTO para a Enviar link
export class PreCadastroDto {
  @ApiProperty({ example: 'João Silva', description: 'Nome do cliente' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'cliente@email.com', description: 'Email para receber o link' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

// DTO para Definir senha
export class ConcluirCadastroDto {
  @ApiProperty({ description: 'Token JWT recebido via Deep Link' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: 'senha123', description: 'Nova senha do usuário', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'A senha deve ter no mínimo 6 caracteres' })
  senha: string;
}