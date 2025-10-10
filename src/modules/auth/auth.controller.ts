import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/tokens.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@GetUser() user: any) {
    await this.authService.logout(user._id);
    return { message: 'Logged out successfully' };
  }

  // Normal Google OAuth login
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() req: Request) {
    // Initiates Google OAuth flow
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    try {
      console.log('🔐 Google OAuth callback received');
      
      const tokens = await this.authService.googleLogin(req);
      
      // Successful login - redirect to frontend with tokens
      const redirectUrl = `${process.env.CLIENT_URL}/callback?access_token=${tokens.accessToken}&refresh_token=${tokens.refreshToken}&expires_in=${tokens.expiresIn}`;
      
      console.log('✅ Google login successful, redirecting to frontend');
      return res.redirect(redirectUrl);
      
    } catch (error) {
      console.error('❌ Google OAuth error:', error.message);
      
      // Redirect to frontend with error information
      const errorRedirectUrl = `${process.env.CLIENT_URL}/callback?error=auth_failed&message=${encodeURIComponent(error.message)}`;
      return res.redirect(errorRedirectUrl);
    }
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@GetUser() user: any) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      googleMail: user.googleMail,
      role: user.role,
      avatar: user.avatar,
      provider: user.provider,
      hasPassword: !!user.password,
      hasGoogle: !!user.googleId,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
