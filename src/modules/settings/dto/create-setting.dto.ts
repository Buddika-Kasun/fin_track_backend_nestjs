import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { SettingType } from "../entities/settings.entity";

export class CreateSettingDto {
  @IsEnum(SettingType)
  type: SettingType;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsString()
  description: string;
}
