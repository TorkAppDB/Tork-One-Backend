import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString, Max, Min } from "class-validator";

export class CreateSetupDto {
    @ApiProperty({
        description: 'Nome do setup',
        example: 'Racha',
        minLength: 3,
        maxLength: 25,
    })
    @IsNotEmpty()
    @IsString()
    NM_setup: string;
    
    @ApiProperty({
        description: 'Mapa (potência) do piggyback - valor de 0 a 6 (compatível com P TORK e G PEDAL)',
        example: 5,
        minimum: 0,
        maximum: 6
    })
    @IsNotEmpty()
    @Min(0)
    @Max(6)
    @IsInt()
    map_piggyback: number;

    @ApiProperty({
        description: 'Mapa/modo do pedal chip - valores de 0 a 8 (0-6 = MAP, 7 = Eco, 8 = Valet)',
        example: 4,
        minimum: 0,
        maximum: 8
    })
    @IsInt()
    @Min(0)
    @Max(8)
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
