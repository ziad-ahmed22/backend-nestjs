import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../common/entities/audit-log.entity.js';
import { AUDIT_ACTION_KEY } from '../decorators/audit.decorator.js';
import { AuthenticatedUser } from '../interfaces/index.js';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('AuditInterceptor');

  constructor(
    private reflector: Reflector,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const auditMeta = this.reflector.getAllAndOverride<{
      action: string;
      entity: string;
    }>(AUDIT_ACTION_KEY, [context.getHandler(), context.getClass()]);

    if (!auditMeta) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser;

    return next.handle().pipe(
      tap(async (response) => {
        try {
          const data = response?.data;
          const logEntry = new AuditLog();
          logEntry.action = auditMeta.action;
          logEntry.entity = auditMeta.entity;
          logEntry.entityId = data?.id;
          logEntry.userId = user?.id;
          logEntry.oldValues = null;
          logEntry.newValues = data
            ? JSON.stringify(data).substring(0, 5000)
            : null;
          logEntry.ip = request.ip || '';
          logEntry.userAgent = request.headers['user-agent'] || '';
          await this.auditLogRepository.save(logEntry);
        } catch (error) {
          this.logger.error('Failed to save audit log', error);
        }
      }),
    );
  }
}
