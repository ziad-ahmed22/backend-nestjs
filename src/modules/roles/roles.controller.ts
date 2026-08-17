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
import { RolesService } from './roles.service.js';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto.js';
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
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions('roles.read')
  async findAll(@Query() pagination: PaginationDto) {
    const result = await this.rolesService.findAll(pagination);
    return paginatedResponse(
      result.data,
      result.total,
      result.page,
      result.limit,
    );
  }

  @Get(':id')
  @RequirePermissions('roles.read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const result = await this.rolesService.findOne(id);
    return successResponse(result);
  }

  @Post()
  @RequirePermissions('roles.create')
  @Audit('CREATE', 'Role')
  async create(@Body() dto: CreateRoleDto) {
    const result = await this.rolesService.create(dto);
    return successResponse(result, 'Role created');
  }

  @Put(':id')
  @RequirePermissions('roles.update')
  @Audit('UPDATE', 'Role')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
  ) {
    const result = await this.rolesService.update(id, dto);
    return successResponse(result, 'Role updated');
  }

  @Delete(':id')
  @RequirePermissions('roles.delete')
  @Audit('DELETE', 'Role')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const result = await this.rolesService.remove(id);
    return successResponse(result, 'Role deleted');
  }
}
