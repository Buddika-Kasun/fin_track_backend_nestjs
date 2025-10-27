import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { Settings, SettingsDocument } from './entities/settings.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Settings.name)
    private settingsModel: Model<SettingsDocument>,
  ) {}

  // Get all settings of a user
  async getAllSettings(userId: string) {
    const settings = await this.settingsModel
        .find({ user_id: userId })
        .select('-user_id -createdAt -updatedAt -__v') 
        .lean()
        .exec();

    return {
        income: settings.filter(s => s.type === 'income'),
        expense: settings.filter(s => s.type === 'expense'),
        payment: settings.filter(s => s.type === 'payment'),
    };
  }


  // Create new setting
  async createSetting(userId: string, createSettingDto: CreateSettingDto) {
    const newSetting = new this.settingsModel({
      ...createSettingDto,
      user_id: userId,
    });
    return newSetting.save();
  }

  // Update setting (only if belongs to user)
  async updateSetting(userId: string, updateSettingDto: UpdateSettingDto) {
    const setting = await this.settingsModel.findById(updateSettingDto._id);

    if (!setting) {
      throw new NotFoundException('Setting not found');
    }

    if (setting.user_id.toString() !== userId.toString()) {
      throw new ForbiddenException('You are not allowed to modify this setting');
    }

    Object.assign(setting, updateSettingDto);
    return setting.save();
  }

  // Delete setting
  async deleteSetting(id: string, userId: string) {
    const setting = await this.settingsModel.findById(id);

    if (!setting) {
      throw new NotFoundException('Setting not found');
    }

    if (setting.user_id.toString() !== userId.toString()) {
      throw new ForbiddenException('You cannot delete this setting');
    }

    await this.settingsModel.deleteOne({ _id: id });
    return { message: 'Setting deleted successfully' };
  }
}
