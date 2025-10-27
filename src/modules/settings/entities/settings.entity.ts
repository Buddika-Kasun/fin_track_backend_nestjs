import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
//import { User } from "src/modules/users/entities/user.entity";

export type SettingsDocument = Settings & Document;

export enum SettingType {
  INCOME = 'income',
  EXPENSE = 'expense',
  PAYMENT = 'payment',
}

@Schema({ timestamps: true })
export class Settings {
  _id: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user_id: Types.ObjectId;

  @Prop({ required: true, enum: SettingType })
  type: SettingType;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  description: string;
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);
