import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ErrorLog } from '../../common/entities/error-log.entity.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  constructor(
    @InjectRepository(ErrorLog)
    private readonly errorLogRepository: Repository<ErrorLog>,
  ) {}

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const resp = exceptionResponse as Record<string, any>;
        message = resp.message || exception.message;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const displayMessage = Array.isArray(message)
      ? message.join(', ')
      : message;

    this.logger.error(
      `${request.method} ${request.url} ${status}: ${displayMessage}`,
    );

    try {
      await this.errorLogRepository.save({
        message: displayMessage,
        statusCode: status,
        path: request.url,
        method: request.method,
        stack: exception instanceof Error ? exception.stack : undefined,
        userAgent: request.headers['user-agent'] || '',
        ip: request.ip || '',
      });
    } catch (logError) {
      this.logger.error('Failed to save error log', logError);
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message: displayMessage,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
