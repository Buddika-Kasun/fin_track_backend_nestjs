import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string | null;

  @IsString()
  provider?: 'local' | 'google' | 'both'; // Optional, defaults to 'local'

  @IsString()
  googleId?: string;

  @IsString()
  googleMail?: string;

  @IsString()
  avatar?: string;
}
