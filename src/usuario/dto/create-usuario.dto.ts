import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class CreateUsuarioDto {
    @ApiProperty({
        description: 'Nome do cliente',
        example: 'Lee Japones',
    })
    @IsString()
    @IsNotEmpty()
    NM_cliente: string;

    @ApiProperty({
        description: 'Email do cliente',
        example: 'lee.japones@email.com',
    })
    @IsString()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({
        description: 'Senha do cliente',
        example: 'senhaSegura123!',
    })
    @IsString()
    @IsNotEmpty()
    hash_senha: string;
}
