import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { TokensDto } from './dto/tokens.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<any> {
    if (registerDto.password !== registerDto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    const user = await this.usersService.create({
      name: registerDto.name,
      email: registerDto.email,
      password: hashedPassword,
      provider: 'local', // Initially local
    });

    //return this.generateTokens(user);
    return { 
      message: 'Registration successful',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      }
    };
  }

  async login(loginDto: LoginDto): Promise<TokensDto> {
    const user = await this.usersService.findByEmail(loginDto.email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Allow login for both local and google-linked accounts with password
    if (user.password) {
      const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }
    } else {
      // User exists but has no password (Google-only user)
      throw new UnauthorizedException('Please login with Google');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    return this.generateTokens(user);
  }

  async googleLogin(req: any): Promise<TokensDto> {
    if (!req.user) {
      throw new UnauthorizedException('Google authentication failed');
    }

    return this.generateTokens(req.user);
  }

  async validateOAuthUser(googleUser: any): Promise<any> {
    const { email, googleId, name, avatar } = googleUser;

    // Find user by email (primary key)
    let user = await this.usersService.findByEmail(email);

    if (user) {
      // User exists - UPDATE EXISTING ACCOUNT with Google info
      const updateData: any = {
        googleId: googleId,
        avatar: avatar,
      };

      // If user was previously local-only, we can keep both auth methods
      if (user.provider === 'local') {
        updateData.provider = 'both'; // Now supports both auth methods
      } else if (user.provider === 'google') {
        updateData.provider = 'google'; // Keep as google (shouldn't happen)
      } else {
        updateData.provider = 'both'; // Already both
      }

      user = await this.usersService.update(user._id.toString(), updateData);
    } else {
      // Create new user for Google OAuth
      user = await this.usersService.create({
        name: name,
        email: email,
        googleId: googleId,
        avatar: avatar,
        provider: 'google',
        password: null,
      });
    }

    return user;
  }

  async linkGoogleAccount(userId: string, googleUser: any): Promise<any> {
    const user = await this.usersService.findById(userId);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check if Google account is already linked to another user
    const existingGoogleUser = await this.usersService.findByGoogleId(googleUser.googleId);
    if (existingGoogleUser && existingGoogleUser._id.toString() !== userId) {
      throw new ConflictException('This Google account is already linked to another user');
    }

    // Update user with Google info
    const updatedUser = await this.usersService.update(userId, {
      googleId: googleUser.googleId,
      avatar: googleUser.avatar,
      provider: user.provider === 'local' ? 'both' : 'google',
    });

    return updatedUser;
  }

  async refreshTokens(refreshToken: string): Promise<TokensDto> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub);
      
      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(user: any): Promise<TokensDto> {
    const payload = { 
      email: user.email, 
      sub: user.id,
      name: user.name,
      role: user.role,
      provider: user.provider
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
    });

    await this.usersService.update(user.id.toString(), { refreshToken });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.getTokenExpiry(accessToken),
    };
  }

  private getTokenExpiry(token: string): number {
    const payload = this.jwtService.decode(token) as any;
    return payload.exp;
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.update(userId, { refreshToken: null });
  }

  // Check if user can link Google account
  async canLinkGoogleAccount(email: string, googleEmail: string): Promise<boolean> {
    return email === googleEmail;
  }
}