import { 
  IsEnum, 
  IsNotEmpty, 
  IsNumber, 
  IsString, 
  IsMongoId, 
  IsDate 
} from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';
import { TransactionType } from '../entities/transaction.entity';

export class CreateTransactionDto {
  @IsNotEmpty()
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsMongoId()
  category_id: Types.ObjectId;

  @IsNotEmpty()
  @IsMongoId()
  paymentMethod_id: Types.ObjectId;

  @IsNotEmpty()
  @IsMongoId()
  user_id: Types.ObjectId;

  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  date: Date;

  @IsNotEmpty()
  @IsString()
  time: string;
}
