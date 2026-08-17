import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ActivitiesService } from './activities.service.js';
import { CreateActivityDto, UpdateActivityDto } from './dto/activity.dto.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import {
  successResponse,
  paginatedResponse,
} from '../../common/dto/response.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { Audit } from '../../common/decorators/audit.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Public()
  @Get()
  async findAll(@Query() pagination: PaginationDto) {
    const result = await this.activitiesService.findAll(pagination);
    return paginatedResponse(
      result.data,
      result.total,
      result.page,
      result.limit,
    );
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const result = await this.activitiesService.findOne(id);
    return successResponse(result);
  }

  @Post()
  @RequirePermissions('activities.create')
  @Audit('CREATE', 'Activity')
  async create(@Body() dto: CreateActivityDto) {
    const result = await this.activitiesService.create(dto);
    return successResponse(result, 'Activity created');
  }

  @Put(':id')
  @RequirePermissions('activities.update')
  @Audit('UPDATE', 'Activity')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateActivityDto,
  ) {
    const result = await this.activitiesService.update(id, dto);
    return successResponse(result, 'Activity updated');
  }

  @Delete(':id')
  @RequirePermissions('activities.delete')
  @Audit('DELETE', 'Activity')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const result = await this.activitiesService.remove(id);
    return successResponse(result, 'Activity deleted');
  }
}
