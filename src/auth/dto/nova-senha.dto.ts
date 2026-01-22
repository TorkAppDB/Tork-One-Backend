import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

export class NovaSenhaDto {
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