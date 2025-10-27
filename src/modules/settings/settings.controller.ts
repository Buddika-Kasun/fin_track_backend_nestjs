import { 
  Body, 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Param, 
  UseGuards 
} from "@nestjs/common";
import { SettingsService } from "./settings.service";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { GetUser } from "src/common/decorators/get-user.decorator";
import { CreateSettingDto } from "./dto/create-setting.dto";
import { UpdateSettingDto } from "./dto/update-setting.dto";

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('all')
  async getAllSettings(@GetUser() user: any) {
    return this.settingsService.getAllSettings(user._id);
  }

  @Post('add')
  async createSetting(
    @GetUser() user: any,
    @Body() createSettingDto: CreateSettingDto
  ) {
    return this.settingsService.createSetting(user._id, createSettingDto);
  }

/*
  @Put('update/:id')
  async updateSetting(
    @Param('id') id: string,
    @Body() updateSettingDto: UpdateSettingDto,
    @GetUser() user: any
  ) {
    return this.settingsService.updateSetting(id, user._id, updateSettingDto);
  }
*/

  @Put('update')
  async updateSetting(
    @Body() updateSettingDto: UpdateSettingDto,
    @GetUser() user: any
  ) {
    return this.settingsService.updateSetting(user._id, updateSettingDto);
  }

  @Delete('delete/:id')
  async deleteSetting(
    @Param('id') id: string,
    @GetUser() user: any
  ) {
    return this.settingsService.deleteSetting(id, user._id);
  }
}
