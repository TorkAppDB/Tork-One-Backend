import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class UpdateFotoDto {
    @ApiProperty({
        description: 'ID da foto no Cloudinary',
        example: 123456,
        required: false,
    })
    @IsInt()
    @IsNotEmpty()
    id_cloudinary: number;
    
    @ApiProperty({
        description: 'URL da foto',
        example: 'imagem.png',
        required: false,
    })
    @IsString()
    @IsNotEmpty()
    url: string;
}