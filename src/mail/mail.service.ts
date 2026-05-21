import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  constructor() {
    
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.TRANSPORTER_EMAIL,
        pass: process.env.TRANSPORTER_SENHA,
      },
      connectionTimeout: 10000, // 10 segundos para conectar
      greetingTimeout: 10000,   // 10 segundos para o greeting
    });
  }

  async sendUserConfirmation(nome: string, email: string, link: string) {
    const htmlTemplate = `
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
      <tr>
        <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="background-color: #ffffff; max-width: 600px; width: 100%; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <tr>
          <td style="padding: 30px; text-align: center; background-color: #F10420; color: #ffffff;">
            <h1 style="margin: 0;">Bem-vindo ao Tork One!</h1>
          </td>
          </tr>
          <tr>
          <td style="padding: 30px; color: #333;">
            <p>Olá, <strong>${nome}</strong>!</p>
            <p>Seu pré-cadastro foi realizado com sucesso.</p>
            <p>Para ativar sua conta e definir sua senha de acesso, clique no botão abaixo:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${link}" style="background-color: #F10420; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
                Definir Minha Senha
              </a>
            </div>

            <p style="font-size: 12px; color: #666;">Se o botão não funcionar, copie este link em algum navegador: <br/>${link}</p>
            <p>Atenciosamente,<br/>Equipe Tork One</p>
          </td>
          </tr>
          <tr>
          <td style="padding: 20px; text-align: center; background-color: #f0f0f0; color: #777; font-size: 12px;">
            © 2025 Tork One. Todos os direitos reservados.
          </td>
          </tr>
        </table>
        </td>
      </tr>
      </table>
    </body>
    `;

    await this.transporter.sendMail({
      from: `"Tork One" <${process.env.TRANSPORTER_EMAIL}>`,
      to: email,
      subject: 'Bem-vindo! Complete seu cadastro ✔️',
      html: htmlTemplate,
    });
  }

  async sendResetPasswordToken(email: string, token: string) {
    const htmlTemplate = `
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 0;">
            <table role="presentation" style="background-color: #ffffff; max-width: 600px; width: 100%; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <tr>
              <td style="padding: 30px; text-align: center; background-color: #F10420; color: #ffffff;">
                <h1 style="margin: 0;">Recuperação de senha</h1>
              </td>
              </tr>
              <tr>
              <td style="padding: 30px; color: #333;">
                <p>Olá,</p>
                <p>Você realizou um pedido de alteração de senha, utilize esse código para fazer a mudança</p>
                <div style="text-align: center; margin: 30px 0;">
                <h3 style="color: #F10420;">Seu código de recuperação é: </h3>
                <h1 style="color: #053345;"><strong>${token}</strong></h1>
                </div>
                <p>Se você não fez esse pedido, pode ignorar este email.</p>
                <p>Atenciosamente,<br/>Equipe Tork One</p>
              </td>
              </tr>
              <tr>
              <td style="padding: 20px; text-align: center; background-color: #f0f0f0; color: #777; font-size: 12px;">
                © 2025 Tork One. Todos os direitos reservados.
              </td>
              </tr>
            </table>
            </td>
          </tr>
          </table>
        </body>
    `;

    await this.transporter.sendMail({
      from: `"Suporte Tork One" <${process.env.TRANSPORTER_EMAIL}>`,
      to: email,
      subject: 'Recuperação de Senha - Tork One',
      html: htmlTemplate,
    });
  }
}