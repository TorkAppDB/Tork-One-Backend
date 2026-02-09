import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Type } from "class-transformer";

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
    @Type(() => Number)
    @IsNotEmpty()
    @IsInt()
    id_usuario: number;

    @ApiProperty({
        description: 'Foto do carro (opcional)',
        type: 'string',
        format: 'binary',
        required: false,
    })
    @IsOptional()
    foto?: any; 

    @ApiProperty({
        description: 'Tipo de origem da foto (opcional)',
        enum: ['customizada', 'modelo'],
        example: 'modelo',
        required: false,
    })
    @IsOptional()
    @IsString()
    tipo_origem?: string;

    @ApiProperty({
        description: 'ID do modelo da foto se tipo_origem=modelo (opcional)',
        example: 'modelo-fogo',
        required: false,
    })
    @IsOptional()
    @IsString()
    modelo_id?: string;
}
