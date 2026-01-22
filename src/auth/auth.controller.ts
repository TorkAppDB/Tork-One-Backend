import { Body, Controller, Param, Patch, Post, UseGuards, Request, HttpCode, HttpStatus, Query, Res, Get } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { ApiOperation, ApiBody, ApiResponse, ApiParam } from "@nestjs/swagger";
import { NovaSenhaDto } from "./dto/nova-senha.dto";
import { AtualizarPerfilDto } from "./dto/atualizar-perfil.dto";
import { LoginDto } from './dto/login.dto';
import { LocalAuthGuard } from './guards/local.authGuard';
import { ConcluirCadastroDto, PreCadastroDto } from "./dto/cadastro.dto";
import type { Response } from 'express'

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Get('redirect-expo') // Rota do Trampolim
    async redirectExpo(@Query('token') token: string, @Res() res: Response) {
    //Quando for pra testar no aplicativo, mudar o link para `exp://${meuIp}:8081/--/cadastro2?token=${token}`
    //E em produção, apenas passar a rota por meio do nome do aplicativo . Ex: torkone/cadastro2
    const meuIp = process.env.IP_LOCAL; // Substitua pelo seu IP local
    const expoUrl = `exp://${meuIp}:8081/--/cadastro2?token=${token}`;

    // Faz o redirecionamento (Status 302)
    return res.redirect(expoUrl);
  }

    @Post('pre-cadastro')
    @ApiOperation({ 
        summary: 'Inicia o cadastro ', 
        description: 'Cria o usuário inativo e envia email com Deep Link.' 
    })
    @ApiResponse({ status: 201, description: 'Link de confirmação enviado.' })
    @ApiResponse({ status: 400, description: 'Usuário já existe e está ativo.' })
    async preCadastro(@Body() dto: PreCadastroDto) {
        // O service espera { nome, email }, o DTO garante isso.
        return await this.authService.preRegister(dto);
    }

    @Post('concluir-cadastro')
    @HttpCode(HttpStatus.OK) // Retorna 200 em vez de 201, pois é uma "finalização"
    @ApiOperation({ 
        summary: 'Finaliza o cadastro', 
        description: 'Recebe o token do Deep Link e a senha para ativar a conta.' 
    })
    @ApiResponse({ status: 200, description: 'Conta ativada com sucesso.' })
    @ApiResponse({ status: 400, description: 'Token inválido ou expirado.' })
    async concluirCadastro(@Body() dto: ConcluirCadastroDto) {
        // O service espera { token, senha_nova }
        return await this.authService.completeRegister({ 
            token: dto.token, 
            senha_nova: dto.senha
        });
    }    

    @UseGuards(LocalAuthGuard)
    @Post('login')
    @ApiOperation({ summary: 'Autentica o usuário e retorna um token JWT' })
    @ApiBody({ type: LoginDto }) // Mostra os campos no Swagger
    login(@Request() req) {
        return this.authService.login(req.user);
    }

    @ApiOperation({
        summary: 'Recuperação de senha',
        description: 'Envia um código de recuperação para o email do usuário',
    })
    @ApiBody({
        schema: {
        type: 'object',
        properties: {
            email: { type: 'string', example: 'usuario@email.com' },
        },
        },
    })
    @ApiResponse({ status: 200, description: 'Código enviado com sucesso' })
    @ApiResponse({ status: 404, description: 'Email não encontrado' })
    @Post('enviar-token')
    async forgotPassword(@Body('email') email: string) {
        return await this.authService.enviarToken(email);
    }

    @ApiOperation({
        summary: 'Validar código de recuperação de senha',
        description: 'Verifica se o código recebido por email é válido',
    })
    @ApiBody({
        schema: {
        type: 'object',
        properties: {
            email: { type: 'string', example: 'usuario@email.com' },
            token: { type: 'string', example: '123456' },
        },
        },
    })
    @ApiResponse({ status: 200, description: 'Código válido' })
    @ApiResponse({ status: 400, description: 'Código inválido' })
    @Post('recuperar-senha/validar-token')
    async validarToken(@Body('email') email: string, @Body('token') token: string) {
        return await this.authService.validarToken(email, token);
    }

    @ApiOperation({
        summary: 'Alterar senha após validação do código',
        description: 'Define uma nova senha para o usuário usando o código recebido',
    })
    @ApiParam({ name: 'token', type: 'string', description: 'Token de recuperação' })
    @ApiBody({ type: NovaSenhaDto })
    @ApiResponse({ status: 200, description: 'Senha alterada com sucesso' })
    @ApiResponse({ status: 400, description: 'Token inválido ou expirado' })
    @Patch('recuperar-senha/:token')
    async alterarSenha(@Param('token') token: string, @Body() data: NovaSenhaDto) {
        return await this.authService.atualizarSenha(token, data);
    }

    @ApiOperation({
        summary: 'Alterar senha no perfil',
        description: 'Altera a senha do usuário autenticado usando o email',
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                email: { type: 'string', example: 'usuario@email.com' },
                senhaAntiga: { type: 'string', example: 'senhaAntiga123' },
                senha: { type: 'string', example: 'novaSenha123' },
                confirmarSenha: { type: 'string', example: 'novaSenha123' },
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Senha alterada com sucesso' })
    @ApiResponse({ status: 400, description: 'Dados inválidos' })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
    @Patch('perfil/alterar-senha')
    async alterarSenhaPerfil(@Body() body: { email: string; senhaAntiga:string; senha: string; confirmarSenha: string }) {
        return await this.authService.alterarSenhaPerfil(body);
    }

    @ApiOperation({
        summary: 'Alterar dados do perfil',
        description: 'Altera nome e email do usuário autenticado',
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                emailAtual: { type: 'string', example: 'usuario@email.com' },
                nome: { type: 'string', example: 'João Silva' },
                email: { type: 'string', example: 'novoemail@email.com' },
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Perfil atualizado com sucesso' })
    @ApiResponse({ status: 400, description: 'Dados inválidos ou email já em uso' })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
    @Patch('perfil/atualizar-dados')
    async alterarPerfil(@Body() body: { emailAtual: string; nome: string; email: string }) {
        return await this.authService.alterarPerfil(body.emailAtual, { nome: body.nome, email: body.email });
    }
}