import { 
    Body, 
    Controller, 
    HttpCode, 
    HttpStatus, 
    Put, 
    UseGuards 
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { GetUser } from "src/common/decorators/get-user.decorator";
import { SetPasswordDto } from "./dto/set-password.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";

@Controller('user')
export class UserController {
    constructor(private usersService: UsersService) {}

    @Put('password/set')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async setPassword(@GetUser() user: any, @Body() setPasswordDto: SetPasswordDto) {
        await this.usersService.setPassword(user._id, setPasswordDto);
        return { message: 'Password set successfully' };
    }

    @Put('password/change')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async changePassword(@GetUser() user: any, @Body() changePasswordDto: ChangePasswordDto) {
        await this.usersService.changePassword(user._id, changePasswordDto);
        return { message: 'Password changed successfully' };
    }
}