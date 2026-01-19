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
}
