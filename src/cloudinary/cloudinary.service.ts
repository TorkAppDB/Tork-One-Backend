import { Injectable, Logger } from '@nestjs/common';
import toStream from 'buffer-to-stream';
import { UploadApiResponse, v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
    private readonly logger = new Logger(CloudinaryService.name);

    async uploadImage(file: Express.Multer.File, folderName: string): Promise<UploadApiResponse> {
        return this.upload(file, folderName, {
            resource_type: 'image',
            transformation: [
                { width: 500, height: 500, crop: 'limit' },
                { quality: 'auto' },
                { fetch_format: 'auto' },
                { flags: 'lossy' },
                { flags: 'strip_profile' }
            ]
        });
    }

    async deleteFile(publicId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (error) => {
                if (error) {
                    this.logger.error('Erro ao deletar arquivo no Cloudinary', error);
                    return reject(new Error('Erro ao deletar arquivo. Tente novamente.'));
                }
                resolve();
            });
        });
    }

  private upload(
    file: Express.Multer.File,
    folderName: string,
    options: Record<string, unknown>
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: folderName, ...options },
        (error, result) => {
          if (error) {
            this.logger.error('Erro ao fazer upload no Cloudinary:', error);
            return reject(new Error('Erro ao fazer upload. Tente novamente.'));
          }
          if (!result) {
            return reject(new Error('Cloudinary não retornou resultado.'));
          }
          resolve(result as UploadApiResponse);
        }
      );

      toStream(file.buffer).pipe(uploadStream);
    });
  }
}
