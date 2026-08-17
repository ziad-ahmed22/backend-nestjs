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
import { UsersService } from './users.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto.js';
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
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions('users.read')
  async findAll(@Query() pagination: PaginationDto) {
    const result = await this.usersService.findAll(pagination);
    return paginatedResponse(
      result.data,
      result.total,
      result.page,
      result.limit,
    );
  }

  @Get(':id')
  @RequirePermissions('users.read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const result = await this.usersService.findOne(id);
    return successResponse(result);
  }

  @Post()
  @RequirePermissions('users.create')
  @Audit('CREATE', 'User')
  async create(@Body() dto: CreateUserDto) {
    const result = await this.usersService.create(dto);
    return successResponse(result, 'User created');
  }

  @Put(':id')
  @RequirePermissions('users.update')
  @Audit('UPDATE', 'User')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ) {
    const result = await this.usersService.update(id, dto);
    return successResponse(result, 'User updated');
  }

  @Delete(':id')
  @RequirePermissions('users.delete')
  @Audit('DELETE', 'User')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const result = await this.usersService.remove(id);
    return successResponse(result, 'User deleted');
  }
}
