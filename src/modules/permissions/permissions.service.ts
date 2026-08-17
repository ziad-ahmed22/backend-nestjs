import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from '../../common/entities/permission.entity.js';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
} from './dto/permission.dto.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async findAll(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const [data, total] = await this.permissionRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });
    if (!permission) {
      throw new NotFoundException(`Permission with ID ${id} not found`);
    }
    return permission;
  }

  async findBySlug(slug: string) {
    return this.permissionRepository.findOne({ where: { slug } });
  }

  async create(dto: CreatePermissionDto) {
    const existing = await this.permissionRepository.findOne({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Permission slug already exists');
    }

    const permission = this.permissionRepository.create(dto);
    return this.permissionRepository.save(permission);
  }

  async update(id: number, dto: UpdatePermissionDto) {
    const permission = await this.findOne(id);

    if (dto.slug && dto.slug !== permission.slug) {
      const existing = await this.permissionRepository.findOne({
        where: { slug: dto.slug },
      });
      if (existing) {
        throw new ConflictException('Permission slug already exists');
      }
    }

    Object.assign(permission, dto);
    return this.permissionRepository.save(permission);
  }

  async remove(id: number) {
    const permission = await this.findOne(id);
    await this.permissionRepository.remove(permission);
    return { deleted: true };
  }
}
