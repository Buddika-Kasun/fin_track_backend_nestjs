import { PartialType } from "@nestjs/mapped-types";
import { CreateSettingDto } from "./create-setting.dto";
import { IsNotEmpty, IsString } from "class-validator";

export class UpdateSettingDto extends PartialType(CreateSettingDto) {
    @IsNotEmpty()
    @IsString()
    _id: string;
}
