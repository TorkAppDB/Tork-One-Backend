import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Type } from "class-transformer";
import { ModeloFotoCarro } from "src/generated/prisma/client";

export class CreateCarroDto {
    @ApiProperty({
        description: 'Nome do carro',
        example: 'Fusca',
    })
    @IsString()
    @IsNotEmpty()
    NM_carro!: string;

    @ApiProperty({
        description: 'ID do usuário dono do carro',
        example: 1,
    })
    @Type(() => Number)
    @IsNotEmpty()
    @IsInt()
    id_usuario!: number;

    @ApiProperty({
        description: 'Foto customizada do carro (upload de arquivo)',
        type: 'string',
        format: 'binary',
        required: false,
    })
    @IsOptional()
    foto?: any; 

    @ApiProperty({
        description: 'ID do modelo de foto pré-definido (ao invés de upload). Se fornecido, "foto" será ignorado.',
        enum: ModeloFotoCarro,
        example: ModeloFotoCarro.MODELO_FOGO,
        required: false,
    })
    @IsOptional()
    @IsEnum(ModeloFotoCarro, { 
        message: 'modelo_id deve ser um dos valores: MODELO_FOGO, MODELO_RAIO, MODELO_VELOCIMETRO' 
    })
    modelo_id?: ModeloFotoCarro;
}
