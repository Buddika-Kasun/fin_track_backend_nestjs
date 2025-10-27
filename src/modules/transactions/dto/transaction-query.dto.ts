import { IsEnum, IsOptional, IsDate, IsMongoId } from 'class-validator';
import { TransactionType} from '../entities/transaction.entity';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class TransactionQueryDto {
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsMongoId()
  category_id?: Types.ObjectId;

  @IsOptional()
  @IsMongoId()
  paymentMethod_id?: Types.ObjectId;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @IsOptional()
  page?: number = 1;

  @IsOptional()
  limit?: number = 10;
}