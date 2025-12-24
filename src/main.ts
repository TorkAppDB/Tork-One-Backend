import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as nodemailer from 'nodemailer';

dotenv.config();
export const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com', // Servidor SMTP do provedor de e-mail (no caso, o Gmail).
  port: 587, // Porta utilizada para envio de e-mails (587 para TLS, 465 para SSL, 25 sem segurança).
  secure: false, // Define se a conexão será segura (false para TLS na porta 587).
  auth: { 
    user: process.env.TRANSPORTER_EMAIL, // Endereço de e-mail usado para enviar os e-mails (vem das variáveis de ambiente).
    pass: process.env.TRANSPORTER_SENHA, // Senha ou App Password do e-mail remetente.
  },
});

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

    // Ativação do class-validator
    app.useGlobalPipes(
      new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
    );
    
    
  //https://docs.nestjs.com/openapi/introduction
  const config = new DocumentBuilder()
    .setTitle('Tork One API')
    .setDescription('Aplicativo de gestao de mapas de piggyback e pedalchip')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT', 
      },
      'access-token', // Nome do esquema de autenticação
    )  // Adiciona autenticação Bearer Token
    .build()
  
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(process.env.PORT || 3100);
}
bootstrap();


