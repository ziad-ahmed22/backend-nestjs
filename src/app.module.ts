import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { RolesModule } from './modules/roles/roles.module.js';
import { PermissionsModule } from './modules/permissions/permissions.module.js';
import { ActivitiesModule } from './modules/activities/activities.module.js';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module.js';
import { ErrorLogsModule } from './modules/error-logs/error-logs.module.js';

import { User } from './common/entities/user.entity.js';
import { Role } from './common/entities/role.entity.js';
import { Permission } from './common/entities/permission.entity.js';
import { Activity } from './common/entities/activity.entity.js';
import { AuditLog } from './common/entities/audit-log.entity.js';
import { ErrorLog } from './common/entities/error-log.entity.js';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter.js';
import { AuditInterceptor } from './common/interceptors/audit.interceptor.js';
import { SeedService } from './seed.service.js';

const entities = [User, Role, Permission, Activity, AuditLog, ErrorLog];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env.DB_DATABASE || 'backend.sqlite',
      entities,
      synchronize: true,
    }),
    TypeOrmModule.forFeature(entities),
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    ActivitiesModule,
    AuditLogsModule,
    ErrorLogsModule,
  ],
  providers: [
    SeedService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
