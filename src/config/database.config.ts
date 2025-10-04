import { MongooseModule } from '@nestjs/mongoose';
import { EnvConfig } from './env.config';

export const DatabaseConfig = MongooseModule.forRoot(EnvConfig.mongoUri);
