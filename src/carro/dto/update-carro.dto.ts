import { PartialType } from '@nestjs/swagger';
import { CreateCarroDto } from './create-carro.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateCarroDto extends PartialType(CreateCarroDto) {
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
