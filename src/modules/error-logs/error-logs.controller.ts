import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ErrorLog } from '../../common/entities/error-log.entity.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { paginatedResponse } from '../../common/dto/response.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('error-logs')
export class ErrorLogsController {
  constructor(
    @InjectRepository(ErrorLog)
    private readonly errorLogRepository: Repository<ErrorLog>,
  ) {}

  @Get()
  @RequirePermissions('error-logs.read')
  async findAll(@Query() pagination: PaginationDto) {
    const { page, limit } = pagination;
    const [data, total] = await this.errorLogRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
    });

    return paginatedResponse(data, total, page, limit);
  }
}
