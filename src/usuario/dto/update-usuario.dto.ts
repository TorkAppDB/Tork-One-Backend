import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class UpdateUsuarioDto {
    @ApiProperty({
        description: 'Nome do cliente',
        example: 'Lee Japones',
        required: false,
    })
    @IsString()
    @IsNotEmpty()
    NM_cliente: string;

    @ApiProperty({
        description: 'Email do cliente',
        example: 'lee.japones@email.com',
        required: false,
    })
    @IsString()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({
        description: 'Senha do cliente',
        example: 'senhaSegura123!',
        required: false,
    })
    @IsString()
    @IsNotEmpty()
    hash_senha: string;
}
