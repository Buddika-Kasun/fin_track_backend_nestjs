import { registerAs } from '@nestjs/config';
import { MongooseModuleOptions } from '@nestjs/mongoose';

export default registerAs('database', (): MongooseModuleOptions => {
  return {
    uri: process.env.MONGODB_URI,
    dbName: process.env.DB_NAME,
    connectionFactory: (connection) => {
      connection.on('connected', () => {
        console.log('MongoDB connected successfully');
      });
      connection.on('error', (error) => {
        console.log('MongoDB connection error: ', error);
      });
      return connection;
    },
  };
});