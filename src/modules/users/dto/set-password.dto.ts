import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class SetPasswordDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(8)
    newPassword: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(8)
    confirmPassword: string;
}