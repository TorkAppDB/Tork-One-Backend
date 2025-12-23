import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class CreateSetupDto {
    @ApiProperty({
        description: 'Nome do setup',
        example: 'Racha',
    })
    @IsNotEmpty()
    @IsString()
    NM_setup: string;
    
    @ApiProperty({
        description: 'Mapa(potencia) do piggyback tabelado pela tabela ASCII',
        example: 'A',
    })
    @IsNotEmpty()
    @IsString()
    map_piggyback: string;

    @ApiProperty({
        description: 'Mapa(potencia) do pedal chip',
        example: 1,
    })
    @IsInt()
    @IsNotEmpty()
    map_pedalchip: number;

    //estavamos pensando em deixar vários setups para cada carro, porém alinharemos com cliente a preferência
    @ApiProperty({
        description: 'ID do usuario associado ao setup',
        example: 1,
    })
    @IsInt()
    @IsNotEmpty()
    id_usuario:number;
}
