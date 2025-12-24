import { Body, Controller, Param, Patch, Post, UseGuards, Request } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { ApiOperation, ApiBody, ApiResponse, ApiParam } from "@nestjs/swagger";
import { NovaSenhaDto } from "./dto/nova-senha.dto";
import { LoginDto } from './dto/login.dto';
import { LocalAuthGuard } from './guards/local.authGuard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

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
    @Patch('recuperar-senha')
    async forgotPassword(@Body('email') email: string) {
        return await this.authService.esqueciSenha(email);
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
    @Patch('recuperar-senha/validar-token/:token')
    async alterarSenha(@Param('token') token: string, @Body() data: NovaSenhaDto) {
        return await this.authService.atualizarSenha(token, data);
    }
}