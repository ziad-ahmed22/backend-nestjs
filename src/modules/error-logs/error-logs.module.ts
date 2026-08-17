import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ErrorLog } from '../../common/entities/error-log.entity.js';
import { ErrorLogsController } from './error-logs.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ErrorLog])],
  controllers: [ErrorLogsController],
})
export class ErrorLogsModule {}
