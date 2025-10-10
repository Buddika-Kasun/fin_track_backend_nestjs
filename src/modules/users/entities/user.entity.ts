import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum AuthProvider {
  LOCAL = 'local',
  GOOGLE = 'google',
  BOTH = 'both', // Supports both credentials and Google
}

@Schema({ timestamps: true })
export class User {
  _id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: false })
  password: string;

  @Prop({ default: 'user' })
  role: string;

  @Prop({ default: true })
  isActive: boolean;

  // Google OAuth fields
  @Prop({ required: false, unique: true, sparse: true })
  googleId: string;

  @Prop({ required: false })
  googleMail: string;

  @Prop({ required: false })
  avatar: string;

  @Prop({ 
    default: AuthProvider.LOCAL,
    enum: AuthProvider 
  })
  provider: AuthProvider;

  @Prop({ required: false })
  refreshToken: string;

  // Timestamps for tracking
  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Index for better query performance
// UserSchema.index({ email: 1 });
// UserSchema.index({ googleId: 1 }, { sparse: true });
