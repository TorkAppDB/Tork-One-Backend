import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class CreateCarroDto {
    @ApiProperty({
        description: 'Nome do carro',
        example: 'Fusca',
    })
    @IsString()
    @IsNotEmpty()
    NM_carro: string;

    @ApiProperty({
        description: 'ID do usuário dono do carro',
        example: 1,
    })
    @IsNotEmpty()
    @IsInt()
    id_usuario: number;

    @ApiProperty({
        description: 'ID da foto do carro',
        example: 1, 
    })
    @IsNotEmpty()
    @IsInt()
    id_foto:number;
}
