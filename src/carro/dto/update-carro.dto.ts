import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateCarroDto } from './create-carro.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
enum ModeloId {
  MODELO_FOGO = 'MODELO_FOGO',
  MODELO_RAIO = 'MODELO_RAIO',
  MODELO_VELOCIMETRO = 'MODELO_VELOCIMETRO',
}
export class UpdateCarroDto extends PartialType(CreateCarroDto) {
    @ApiPropertyOptional({ description: 'Nome do carro' })
    @IsOptional()
    @IsString()
    NM_carro?: string;

    @ApiPropertyOptional({ 
        description: 'ID do modelo pré-definido',
        enum: ModeloId
    })
    @IsOptional()
    @ValidateIf((o) => o.modelo_id !== null && o.modelo_id !== undefined && o.modelo_id !== '')
    @IsEnum(ModeloId, { 
        message: 'modelo_id deve ser um dos valores: MODELO_FOGO, MODELO_RAIO, MODELO_VELOCIMETRO' 
    })
    modelo_id?: ModeloId;

    @ApiProperty({
        description: 'Flag para apagar a foto do carro',
        example: false,
        required: false,
    })
    @IsOptional()
    @IsBoolean()
    @Transform(({ value }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
    })
    apagarFoto?: boolean;
}
