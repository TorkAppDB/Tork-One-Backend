import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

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