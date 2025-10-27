import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionsService } from './transactions.service';
import { TransactionQueryDto } from './dto/transaction-query.dto';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  // GET /transactions/all?type=&category_id=...
  @Get('all')
  async getAllTransactions(
    @GetUser() user: any,
    @Query() query: TransactionQueryDto,
  ) {
    return this.transactionsService.getAllTransactions(user._id, query);
  }

  // POST /transactions/add
  @Post('add')
  async createTransaction(
    @GetUser() user: any,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.transactionsService.createTransaction(
      user._id,
      createTransactionDto,
    );
  }

  // PUT /transactions/update
  @Put('update')
  async updateTransaction(
    @GetUser() user: any,
    @Body() updateTransactionDto: UpdateTransactionDto,
  ) {
    return this.transactionsService.updateTransaction(
      user._id,
      updateTransactionDto,
    );
  }

  // DELETE /transactions/delete/:id
  @Delete('delete/:id')
  async deleteTransaction(
    @GetUser() user: any,
    @Param('id') id: string,
  ) {
    return this.transactionsService.deleteTransaction(id, user._id);
  }
}
