import { BadRequestException, HttpException, Injectable, NotFoundException, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsuarioService } from 'src/usuario/usuario.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { NovaSenhaDto } from './dto/esqueceu-senha.dto';
import { MailService } from 'src/mail/mail.service';
import { AtualizarPerfilDto, AtualizarSenhaPerfilDto } from './dto/atualizar-perfil.dto';


@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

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
      throw new BadRequestException('Este email já está cadastrado. Faça login ou use outro email.');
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
    } else {
      // Usuário já existe mas está inativo: atualiza o nome caso tenha mudado
      if (user.NM_cliente !== dto.nome) {
        user = await this.prisma.usuario.update({
          where: { id: user.id },
          data: { NM_cliente: dto.nome },
        });
      }
    }

    // Gera Token JWT (contém o ID do usuário)
    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '30m', 
    });
    
    // Salva o token no banco para poder invalidá-lo após o uso
    // (impede que o mesmo link seja reutilizado para sobrescrever a senha)
    await this.prisma.usuario.update({
      where: { id: user.id },
      data: { token_cadastro: token },
    });

    // Pega a URL base do backend (em produção será o link do Render, em dev o IP local)
    const backendUrl = process.env.BACKEND_URL || `http://${process.env.IP_LOCAL || 'localhost'}:3100`;
    const linkParaEmail = `${backendUrl}/auth/signup-redirect?token=${token}`;
    // Monta o Deep Link final

    // Chama o serviço de email (agora passando o nome, email e link)
    try {
      await this.mailService.sendUserConfirmation(
        user.NM_cliente, 
        user.email, 
        linkParaEmail
      );
    } catch (err) {
      this.logger.error(`Falha ao enviar e-mail de cadastro para ${user.email}`, err?.stack);
      // o usuário inativo já foi criado — não derrube a request por causa do e-mail
    }

    return { message: 'Link de confirmação enviado para o e-mail.' };
  }
    
    async completeRegister(dto: { token: string; senha_nova: string }) {
      try {
        const payload = this.jwtService.verify(dto.token, { 
          secret: process.env.JWT_SECRET 
        });

        const usuarioId = payload.sub; 
        // Verifica se o token recebido é o mesmo que está salvo no banco.
        // Se não bater (ou estiver null), o link já foi usado ou substituído.
        const usuario = await this.prisma.usuario.findUnique({
          where: { id: usuarioId },
        });

        if (!usuario || usuario.token_cadastro !== dto.token) {
          throw new UnauthorizedException('Link inválido ou já utilizado.');
        }

        const hash = await bcrypt.hash(dto.senha_nova, 10);

        await this.prisma.usuario.update({
          where: { id: usuarioId },
          data: {
            token_cadastro: null, // Invalida o token: impede a reutilização do link
            hash_senha: hash, 
            ativo: true,     
          },
        });

        return { message: 'Conta ativada com sucesso!' };

      } catch (error) {
        // Erros já tratados (ex.: "link já utilizado") são repassados;
        // o resto (JWT inválido/expirado) vira a mensagem genérica.
        if (error instanceof HttpException) {
          throw error;
        }
        throw new BadRequestException('Link inválido ou expirado.');
      }
    }          

    async validateUser(email: string, pass: string): Promise<any> {
      const user = await this.usuarioService.findByEmail(email);

      // Usuário não existe
      if (!user) {
        throw new NotFoundException('Usuário não encontrado. Verifique o email digitado.');
      }

      // Conta não está ativa
      if (!user.ativo) {
        throw new UnauthorizedException('Sua conta ainda não foi ativada. Verifique seu email.');
      }

      // Senha não foi configurada (caso edge)
      if (!user.hash_senha) {
        throw new UnauthorizedException('Conta sem senha configurada. Complete seu cadastro.');
      }

      // Senha incorreta
      const senhaValida = await bcrypt.compare(pass, user.hash_senha);
      if (!senhaValida) {
        throw new UnauthorizedException('Email ou senha incorretos.');
      }

      // Tudo OK, retorna o usuário
      const { hash_senha, ...result } = user;
      return result;
    }

    async login(user:any) {
        // Validação do objeto user
        if (!user) {
            throw new UnauthorizedException('Dados de autenticação inválidos.');
        }

        if (!user.id || !user.email) {
            throw new BadRequestException('Dados do usuário estão incompletos.');
        }

        try {
            const payload = { 
                id: user.id, 
                email: user.email,
                NM_cliente: user.NM_cliente 
            };

            const jwtToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_SECRET,
                expiresIn: '15d',
            });

            return { access_token: jwtToken, payload: payload };
        } catch (error) {
            throw new UnauthorizedException('Erro ao gerar token de autenticação. Tente novamente.');
        }
    }

    generateRandomToken(): string {
        return crypto.randomInt(100000, 1000000).toString();
    }

    async enviarToken(email: string) {
      const usuario = await this.usuarioService.findByEmail(email); // ou this.prisma.usuario...
      
      if (!usuario) {
        throw new NotFoundException('Email não encontrado. Verifique se digitou corretamente.');
      }
      const resetToken = this.generateRandomToken();
      await this.usuarioService.saveResetToken(usuario.id, resetToken);
      
      //manda o email
      try {
        await this.mailService.sendResetPasswordToken(email, resetToken);
      } catch (err) {
        this.logger.error(`Falha ao enviar e-mail de recuperação para ${email}`, err?.stack);
      }

      return { message: 'Código de recuperação enviado para o email.' };
    }
    
    
  async validarToken(email: string, token: string) {
    const usuario = await this.usuarioService.findByEmail(email);
    if (!usuario) {
      throw new NotFoundException('Email não encontrado.');
    }
    if (usuario.token_esqueci_senha !== token) {
      throw new UnauthorizedException('Código inválido ou expirado. Solicite um novo código.');
    }
    return { message: 'Código válido.' };
  }
  
  async atualizarSenha(token: string, data: NovaSenhaDto) {
  const usuario = await this.usuarioService.findByResetToken(token);
  if (!usuario) {
    throw new UnauthorizedException('Código inválido ou expirado. Solicite um novo código.');
  }
  
  if (data.senha !== data.confirmarSenha) {
    throw new BadRequestException('As senhas não coincidem. Digite senhas iguais.');
  }
  
  const hashedPassword = await bcrypt.hash(data.senha, 10);
  await this.usuarioService.updatePassword(usuario.id, hashedPassword);
  await this.usuarioService.saveResetToken(usuario.id, '');
  
  return { message: 'Senha alterada com sucesso.' };
  }

  async alterarSenhaPerfil( data: AtualizarSenhaPerfilDto) {
    try{
      const usuario = await this.usuarioService.findAndValidatePassword(data.email, data.senhaAntiga);
      if (!usuario) {
        throw new NotFoundException('Usuário não encontrado.');
      }
  
      if (!usuario.ativo) {
        throw new UnauthorizedException('Conta inativa.');
      }
      
      const hashedPassword = await bcrypt.hash(data.senha, 10);
      await this.usuarioService.updatePassword(usuario.id, hashedPassword);
  
      return { message: 'Senha alterada com sucesso.' };

    } catch(error) {
      throw new BadRequestException('Erro ao validar senha: ' + error.message);
    }
  }

  async alterarPerfil(data: AtualizarPerfilDto) {
    const usuario = await this.usuarioService.findByEmail(data.emailAtual);
    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    if (!usuario.ativo) {
      throw new UnauthorizedException('Conta inativa.');
    }

    await this.usuarioService.updateProfile(usuario.id, data.nome, data.email);

    return { message: 'Perfil atualizado com sucesso.' };
  }
}
