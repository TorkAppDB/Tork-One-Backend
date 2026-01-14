import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioService } from 'src/usuario/usuario.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { NovaSenhaDto } from './dto/nova-senha.dto';
import { MailService } from 'src/mail/mail.service';


@Injectable()
export class AuthService {
    constructor(
        private readonly usuarioService: UsuarioService,
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly mailService:MailService,
    ) {}

    async preRegister(dto: { nome: string; email: string }) {
    const userExists = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });

    // Se já existe e está ativo, não deixa cadastrar de novo
    if (userExists && userExists.ativo) {
      throw new BadRequestException('Usuário já cadastrado.');
    }

    let user = userExists;

    // Se não existe, cria o registro inicial (Inativo e sem senha)
    if (!user) {
      user = await this.prisma.usuario.create({
        data: {
          NM_cliente: dto.nome,
          email: dto.email,
          ativo: false,
          hash_senha: null,
        },
      });
    }

    // Gera Token JWT (contém o ID do usuário)
    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '30m', 
    });
    const IP = process.env.IP_LOCAL;
    // Pega a URL base do .env cadastro2... depende 
    const backendUrl = `http://${IP}:3100`
    const linkParaEmail = `${backendUrl}/auth/redirect-expo?token=${token}`;
    // Monta o Deep Link final

    // Chama o serviço de email (agora passando o nome, email e link)
    await this.mailService.sendUserConfirmation(
      user.NM_cliente, 
      user.email, 
      linkParaEmail
    );

    return { message: 'Link de confirmação enviado para o e-mail.' };
  }
    
    async completeRegister(dto: { token: string; senha_nova: string }) {
      try {
        const payload = this.jwtService.verify(dto.token, { 
          secret: process.env.JWT_SECRET 
        });

        const usuarioId = payload.sub; 
        const hash = await bcrypt.hash(dto.senha_nova, 10);

        await this.prisma.usuario.update({
          where: { id: usuarioId },
          data: {
            hash_senha: hash, 
            ativo: true,     
          },
        });

        return { message: 'Conta ativada com sucesso!' };

      } catch (error) {
        throw new BadRequestException('Link inválido ou expirado.');
      }
    }          

    async validateUser(email: string, pass: string): Promise<any> {
      const user = await this.usuarioService.findByEmail(email);

        if (
            user && 
            user.ativo &&            
            user.hash_senha &&        
            (await bcrypt.compare(pass, user.hash_senha))
        ) {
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

    async enviarToken(email: string) {
      const usuario = await this.usuarioService.findByEmail(email); // ou this.prisma.usuario...
      
      if (!usuario) {
        throw new NotFoundException('Email não encontrado.');
      }
      const resetToken = this.generateRandomToken();
      await this.usuarioService.saveResetToken(usuario.id, resetToken);
      //manda o email
      await this.mailService.sendResetPasswordToken(email, resetToken);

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
