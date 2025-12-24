import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioService } from 'src/usuario/usuario.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { NovaSenhaDto } from './dto/nova-senha.dto';
import { transporter } from 'src/main';

@Injectable()
export class AuthService {
    constructor(
        private readonly usuarioService: UsuarioService,
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) {}

    async validateUser(email:string, pass:string): Promise<any> {
        const user = await this.usuarioService.findByEmail(email);
        if (user && (await bcrypt.compare(pass, user.hash_senha))) {
            const { hash_senha, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user:any) {
        const payload = { id: user.id, email: user.email };

        const jwtToken = this.jwtService.sign(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: '15d',
        });

        return { access_token: jwtToken, payload: payload };
    }

    generateRandomToken(): string {
        return crypto.randomInt(100000, 1000000).toString();
    }

    async esqueciSenha(email: string) {
      const usuario = await this.usuarioService.findByEmail(email);
      if (!usuario) {
        throw new NotFoundException('Email não encontrado.');
      }

      const resetToken = this.generateRandomToken();
      await this.usuarioService.saveResetToken(usuario.id, resetToken);

      await transporter.sendMail({
        from: 'Suporte Tork One <torkoneapp@gmail.com>',
        to: email,
        subject: 'Recuperação de Senha - Tork One',
        html: `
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
                <h3 style="color: #F10420;">Seu código de recuperação é: </h2>
                <h1 style="color: #053345;"><strong>${resetToken}</strong></h1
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
        `,
      });

      return { message: 'Código de recuperação enviado para o email.' };
  }

  async validarToken(email: string, token: string) {
    const usuario = await this.usuarioService.findByEmail(email);
    if (!usuario || usuario.token_esqueci_senha !== token) {
      throw new UnauthorizedException('Código inválido ou expirado.');
    }
    return { message: 'Código válido.' };

  }
  
  async atualizarSenha(token: string, data: NovaSenhaDto) {
  const usuario = await this.usuarioService.findByResetToken(token);
  if (!usuario) {
    throw new UnauthorizedException('Código inválido ou expirado.');
  }
  
  if (data.senha !== data.confirmarSenha) {
    throw new UnauthorizedException('As senhas não coincidem.');
  }
  
  const hashedPassword = await bcrypt.hash(data.senha, 10);
  await this.usuarioService.updatePassword(usuario.id, hashedPassword);
  await this.usuarioService.saveResetToken(usuario.id, '');
  
  return { message: 'Senha alterada com sucesso.' };
  }
}
