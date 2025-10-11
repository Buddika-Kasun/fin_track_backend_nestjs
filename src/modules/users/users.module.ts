import { Module } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UserSchema } from "./entities/user.entity";
import { MongooseModule } from "@nestjs/mongoose";
import { UserController } from "./user.controller";

@Module({
    imports: [
        MongooseModule.forFeature([{ name: 'User', schema: UserSchema }])
    ],
    controllers: [UserController],
    providers: [UsersService],
    exports: [UsersService],
})
export class UsersModule {}