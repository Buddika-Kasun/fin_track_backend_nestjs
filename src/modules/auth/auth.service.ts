// src/modules/auth/auth.service.ts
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

    // Check if user can login with password
    if (!user.password) {
      throw new UnauthorizedException('Please login with Google');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    return this.generateTokens(user, !!loginDto.remember);
  }

  async googleLogin(req: any): Promise<TokensDto> {
    if (!req.user) {
      throw new UnauthorizedException('Google authentication failed');
    }

    return this.generateTokens(req.user, true);
  }

  /*
  async validateOAuthUser(googleUser: any): Promise<any> {
    const { email, googleId, name, avatar } = googleUser;

    console.log(`🔐 Validating OAuth user: ${email}, Google ID: ${googleId}`);

    // FIRST: Check if this Google account is already linked to any user
    const existingByGoogleId = await this.usersService.findByGoogleId(googleId);
    if (existingByGoogleId) {
      console.log(`✅ Google account already linked to: ${existingByGoogleId.email}`);
      return existingByGoogleId;
    }

    // SECOND: Find user by email
    const existingByEmail = await this.usersService.findByEmail(email);

    if (existingByEmail) {
      console.log(`📧 Email already registered: ${email}, linking Google account...`);
      
      // Check if user already has a different Google account linked
      if (existingByEmail.googleId && existingByEmail.googleId !== googleId) {
        console.log(`🔄 User already has different Google account, updating to new one`);
        // Update to new Google account but KEEP existing auth methods
      }

      // AUTO-LINK: Add Google OAuth to existing user (KEEP PASSWORD)
      const updateData: any = {
        googleId: googleId,
        googleMail: email,
        avatar: avatar,
      };

      // Update provider to support BOTH methods
      if (existingByEmail.provider === 'local') {
        updateData.provider = 'both'; // Now supports both password and Google
      } else if (existingByEmail.provider === 'google') {
        updateData.provider = 'both'; // Add password capability (though they don't have password yet)
      }
      // If already 'both', no change needed

      const updatedUser = await this.usersService.update(existingByEmail._id.toString(), updateData);
      console.log(`✅ Successfully added Google OAuth to existing user: ${updatedUser.email}`);
      console.log(`✅ User can now login with: ${updatedUser.password ? 'Password' : 'No Password'} + ${updatedUser.googleId ? 'Google' : 'No Google'}`);
      
      return updatedUser;
    }

    // THIRD: Create new user for Google OAuth (NO PASSWORD)
    console.log(`👤 Creating new Google OAuth user: ${email}`);
    const newUser = await this.usersService.create({
      name: name,
      email: email,
      googleId: googleId,
      googleMail: email,
      avatar: avatar,
      provider: 'google',
      password: null, // NO PASSWORD
    });

    return newUser;
  }
  */
  async validateOAuthUser(googleUser: any): Promise<any> {
    const { email, googleId, name, avatar } = googleUser;

    console.log(`🔐 Validating OAuth user: ${email}, Google ID: ${googleId}`);

    // STEP 1: Check if email already exists in our system
    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser) {
      console.log(`📧 Email already registered: ${email}`);
      
      // If email exists, link this Google account to the existing user
      console.log(`🔄 Linking Google account to existing user: ${email}`);
      
      const updateData: any = {
        googleId: googleId,
        googleMail: email,
        avatar: existingUser.avatar || avatar, // Keep existing avatar if present
      };

      // Update provider based on current status
      if (existingUser.provider === 'local') {
        updateData.provider = 'both'; // Now supports both password and Google
      } else if (existingUser.provider === 'google') {
        updateData.provider = 'google'; // Keep as Google-only
      } else {
        updateData.provider = 'both'; // Already both
      }

      const updatedUser = await this.usersService.update(existingUser._id.toString(), updateData);
      console.log(`✅ Successfully linked Google to existing user: ${updatedUser.email}`);
      
      return updatedUser;
    }

    // STEP 2: No existing user found - create new user for Google OAuth
    console.log(`👤 Creating new Google OAuth user: ${email}`);
    const newUser = await this.usersService.create({
      name: name,
      email: email,
      googleId: googleId,
      googleMail: email,
      avatar: avatar,
      provider: 'google',
      password: null,
    });

    return newUser;
  }

  /*
  async linkGoogleAccount(userId: string, googleUser: any): Promise<any> {
    const user = await this.usersService.findById(userId);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check if Google account is already linked to another user
    const existingGoogleUser = await this.usersService.findByGoogleId(googleUser.googleId);
    if (existingGoogleUser && existingGoogleUser._id.toString() !== userId) {
      // Remove Google link from previous user
      await this.usersService.update(existingGoogleUser._id.toString(), {
        googleId: undefined,
        provider: existingGoogleUser.password ? 'local' : 'google'
      });
    }

    // Add Google OAuth to existing user (KEEP PASSWORD)
    const updatedUser = await this.usersService.update(userId, {
      googleId: googleUser.googleId,
      //avatar: googleUser.avatar,
      provider: 'both', // Support both password and Google
      // KEEP existing password - DO NOT remove it
    });

    console.log(`✅ Google OAuth added to user: ${updatedUser.email}`);
    console.log(`✅ User can now login with both password and Google`);
    return updatedUser;
  }
  
  async linkGoogleAccount(userId: string, googleUser: any): Promise<any> {
    const user = await this.usersService.findById(userId);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { email: googleEmail, googleId } = googleUser;

    console.log(`🔗 Linking Google account to user: ${user.email}, Google email: ${googleEmail}`);

    // STEP 1: Check if Google account is already linked to another user
    const existingGoogleUser = await this.usersService.findByGoogleId(googleId);
    if (existingGoogleUser && existingGoogleUser._id.toString() !== userId) {
      throw new ConflictException(
        'This Google account is already linked to another user. Please use a different Google account.'
      );
    }

    // STEP 2: Check if the Google email already exists as a local user
    const existingEmailUser = await this.usersService.findByEmail(googleEmail);
    if (existingEmailUser && existingEmailUser._id.toString() !== userId) {
      throw new ConflictException(
        'This Google email is already registered as a local account. Please use a different Google account.'
      );
    }

    // STEP 3: All checks passed - link Google account
    const updateData: any = {
      googleId: googleId,
      googleMail: googleEmail,
      avatar: googleUser.avatar,
    };

    // Update provider to support both methods
    if (user.provider === 'local') {
      updateData.provider = 'both';
    }

    const updatedUser = await this.usersService.update(userId, updateData);

    console.log(`✅ Google OAuth successfully linked to user: ${updatedUser.email}`);
    return updatedUser;
  }
  */

  async refreshTokens(refreshToken: string): Promise<TokensDto> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub);
      
      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(user, true);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(user: any, remember: boolean ): Promise<TokensDto> {
    const payload = { 
      email: user.email, 
      sub: user._id ? user._id.toString() : user.id,
      name: user.name,
      role: user.role,
      provider: user.provider
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: 
        remember ? 
          this.configService.get<string>('JWT_ACCESS_EXPIRES_IN_REMEMBER') || '1d' 
          :
          this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
    });

    await this.usersService.update(user._id ? user._id.toString() : user.id, { refreshToken });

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
  /*
  async canLinkGoogleAccount(email: string, googleEmail: string): Promise<boolean> {
    return email === googleEmail;
  }

  // Check if user can link Google account with additional validations
  async canLinkGoogleAccount(userEmail: string, googleEmail: string, googleId: string): Promise<{ canLink: boolean; message?: string }> {
    // Check if emails match
    if (userEmail !== googleEmail) {
      return { 
        canLink: false, 
        message: 'Google account email does not match your account email' 
      };
    }

    // Check if Google account is already linked to another user
    const existingGoogleUser = await this.usersService.findByGoogleId(googleId);
    if (existingGoogleUser && existingGoogleUser.email !== userEmail) {
      return { 
        canLink: false, 
        message: 'This Google account is already linked to another user' 
      };
    }

    // Check if Google email exists as a different local user
    const existingEmailUser = await this.usersService.findByEmail(googleEmail);
    if (existingEmailUser && existingEmailUser.email !== userEmail) {
      return { 
        canLink: false, 
        message: 'This Google email is already registered as a different account' 
      };
    }

    return { canLink: true };
  }

  // Helper method to check email status
  async checkEmailExists(email: string): Promise<any> {
    return this.usersService.findByEmail(email);
  }
  */
  
}