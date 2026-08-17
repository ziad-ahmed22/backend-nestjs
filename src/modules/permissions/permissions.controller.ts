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
import { PermissionsService } from './permissions.service.js';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
} from './dto/permission.dto.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import {
  successResponse,
  paginatedResponse,
} from '../../common/dto/response.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/permissions.decorator.js';
import { Audit } from '../../common/decorators/audit.decorator.js';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @RequirePermissions('permissions.read')
  async findAll(@Query() pagination: PaginationDto) {
    const result = await this.permissionsService.findAll(pagination);
    return paginatedResponse(
      result.data,
      result.total,
      result.page,
      result.limit,
    );
  }

  @Get(':id')
  @RequirePermissions('permissions.read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const result = await this.permissionsService.findOne(id);
    return successResponse(result);
  }

  @Post()
  @RequirePermissions('permissions.create')
  @Audit('CREATE', 'Permission')
  async create(@Body() dto: CreatePermissionDto) {
    const result = await this.permissionsService.create(dto);
    return successResponse(result, 'Permission created');
  }

  @Put(':id')
  @RequirePermissions('permissions.update')
  @Audit('UPDATE', 'Permission')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePermissionDto,
  ) {
    const result = await this.permissionsService.update(id, dto);
    return successResponse(result, 'Permission updated');
  }

  @Delete(':id')
  @RequirePermissions('permissions.delete')
  @Audit('DELETE', 'Permission')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const result = await this.permissionsService.remove(id);
    return successResponse(result, 'Permission deleted');
  }
}
