import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class UpdateSetupDto {
    @ApiProperty({
        description: 'Nome do setup',
        example: 'Racha',
        required: false,
    })
    @IsNotEmpty()
    @IsString()
    NM_setup: string;
    
    @ApiProperty({
        description: 'Mapa(potencia) do piggyback tabelado pela tabela ASCII',
        example: 'A',
        required: false,
    })
    @IsNotEmpty()
    @IsString()
    map_piggyback: string;

    @ApiProperty({
        description: 'Mapa(potencia) do pedal chip',
        example: 1,
        required: false,
    })
    @IsInt()
    @IsNotEmpty()
    map_pedalchip: number;

    //estavamos pensando em deixar vários setups para cada carro, porém alinharemos com cliente a preferência
    @ApiProperty({
        description: 'ID do carro associado ao setup',
        example: 1,
        required: false,
    })
    @IsInt()
    @IsNotEmpty()
    id_carro:number;
}
