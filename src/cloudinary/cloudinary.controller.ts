import { Controller, UploadedFile, UseInterceptors, Post, Body, BadRequestException } from '@nestjs/common';
import { CloudinaryService } from './cloudinary.service';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Cloudinary')
@Controller('cloudinary')
export class CloudinaryController {
    constructor(private readonly cloudinaryService : CloudinaryService) {}

    @Post('upload')
    @ApiOperation({ summary : "Da upload em uma imagem na pasta cujo nome é dado e retorna o link e id da imagem" })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
                folder: {
                    type: 'string',
                    description: 'Nome da pasta no Cloudinary',
                },
            },
        },
    })
    @UseInterceptors(FileInterceptor('file'))
    async createImage(@UploadedFile() file: Express.Multer.File, @Body ('folder') folder : string) {
        if (!file) throw new BadRequestException('Arquivo não encontrado!');
        console.log(folder)
        return await this.cloudinaryService.uploadImage(file, folder);
    }
}