import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
//import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
//import { TransactionsModule } from './modules/transactions/transactions.module';
import databaseConfig from './config/database.config';
import { validate } from './config/env.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      validate,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
        dbName: configService.get<string>('DB_NAME'),
      }),
      inject: [ConfigService],
    }),
    //UsersModule,
    AuthModule,
    //TransactionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}