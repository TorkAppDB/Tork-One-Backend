import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class UploadFotoDto {
    @ApiProperty({
        description: 'Foto do carro',
        type: 'string',
        format: 'binary',
    })
    foto: any;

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
