import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class CreateFotoDto {
    @ApiProperty({
        description: 'ID da foto no Cloudinary',
        example: 123456,
    })
    @IsInt()
    @IsNotEmpty()
    id_cloudinary: number;
    
    @ApiProperty({
        description: 'URL da foto',
        example: 'imagem.png',
    })
    @IsString()
    @IsNotEmpty()
    url: string;
}
