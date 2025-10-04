import dotenv from 'dotenv';

dotenv.config();

export const EnvConfig = {
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/testdb',
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || 'changeme',
};
