import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    const clientID = configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = configService.get<string>('GOOGLE_CLIENT_SECRET');
    const callbackURL = configService.get<string>('GOOGLE_CALLBACK_URL');

    if (!clientID || !clientSecret || !callbackURL) {
      throw new Error('Google OAuth environment variables are not set');
    }

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ['email', 'profile'],
      passReqToCallback: true, // Important for getting request in validate
    });
  }

  async validate(
    request: any,
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { name, emails, photos, id } = profile;
    
    const googleUser = {
      googleId: id,
      email: emails[0].value,
      name: name.givenName + ' ' + name.familyName,
      avatar: photos[0]?.value,
      accessToken,
      refreshToken,
    };

    try {
      // Check if we're in linking flow (has user in request)
      const linkingUser = request.user;
      
      if (linkingUser) {
        // Account linking flow - link Google to existing user
        const canLink = await this.authService.canLinkGoogleAccount(
          linkingUser.email, 
          googleUser.email
        );
        
        if (!canLink) {
          return done(new Error('Google account email does not match your account email'));
        }

        const linkedUser = await this.authService.linkGoogleAccount(
          linkingUser._id.toString(), 
          googleUser
        );
        return done(null, linkedUser);
      } else {
        // Normal Google login flow
        const validatedUser = await this.authService.validateOAuthUser(googleUser);
        return done(null, validatedUser);
      }
    } catch (error) {
      return done(error, false);
    }
  }
}
