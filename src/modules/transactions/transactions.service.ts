import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { Transaction, TransactionDocument, TransactionType } from './entities/transaction.entity';
import { TransactionQueryDto } from './dto/transaction-query.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
  ) {}

  // Create new transaction
  async createTransaction(userId: string, createTransactionDto: CreateTransactionDto) {
    const transaction = new this.transactionModel({
      ...createTransactionDto,
      user_id: userId,
    });
    return transaction.save();
  }

  // Get all transactions with filtering & pagination
  async getAllTransactions(userId: string, query: TransactionQueryDto) {
    const { type, category_id, paymentMethod_id, startDate, endDate, page = 1, limit = 10 } = query;

    const filters: any = { user_id: new Types.ObjectId(userId) };
    if (type) filters.type = type;
    if (category_id) filters.category_id = category_id;
    if (paymentMethod_id) filters.paymentMethod_id = paymentMethod_id;
    if (startDate && endDate) {
      filters.date = { $gte: startDate, $lte: endDate };
    }

    const transactions = await this.transactionModel
      .find(filters)
      .sort({ date: -1, time: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    const total = await this.transactionModel.countDocuments(filters);

    return {
      data: transactions,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalRecords: total,
    };
  }

  // Find single transaction by ID (and user permission)
  async findOne(id: string, userId: string) {
    const transaction = await this.transactionModel.findById(id).lean();
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.user_id.toString() !== userId.toString())
      throw new ForbiddenException('You are not allowed to view this transaction');
    return transaction;
  }

  // Update transaction
  async updateTransaction(userId: string, updateTransactionDto: UpdateTransactionDto) {
    const transaction = await this.transactionModel.findById(updateTransactionDto._id);
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.user_id.toString() !== userId.toString())
      throw new ForbiddenException('You are not allowed to update this transaction');

    Object.assign(transaction, updateTransactionDto);
    return transaction.save();
  }

  // Delete transaction
  async deleteTransaction(id: string, userId: string) {
    const transaction = await this.transactionModel.findById(id);
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.user_id.toString() !== userId.toString())
      throw new ForbiddenException('You are not allowed to delete this transaction');

    await this.transactionModel.deleteOne({ _id: id });
    return { message: 'Transaction deleted successfully' };
  }
}
