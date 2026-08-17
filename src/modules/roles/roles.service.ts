import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from '../../common/entities/role.entity.js';
import { Permission } from '../../common/entities/permission.entity.js';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async findAll(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const [data, total] = await this.roleRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
      relations: { permissions: true },
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: { permissions: true },
    });
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  async findBySlug(slug: string) {
    return this.roleRepository.findOne({
      where: { slug },
      relations: { permissions: true },
    });
  }

  async create(dto: CreateRoleDto) {
    const existing = await this.roleRepository.findOne({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Role slug already exists');
    }

    let permissions: Permission[] = [];
    if (dto.permissionIds?.length) {
      permissions = await this.permissionRepository.findBy({
        id: In(dto.permissionIds),
      });
    }

    const role = this.roleRepository.create({
      name: dto.name,
      slug: dto.slug,
      isActive: dto.isActive,
      permissions,
    });

    return this.roleRepository.save(role);
  }

  async update(id: number, dto: UpdateRoleDto) {
    const role = await this.findOne(id);

    if (dto.slug && dto.slug !== role.slug) {
      const existing = await this.roleRepository.findOne({
        where: { slug: dto.slug },
      });
      if (existing) {
        throw new ConflictException('Role slug already exists');
      }
    }

    if (dto.permissionIds !== undefined) {
      role.permissions = await this.permissionRepository.findBy({
        id: In(dto.permissionIds),
      });
    }

    if (dto.name) role.name = dto.name;
    if (dto.slug) role.slug = dto.slug;
    if (dto.isActive !== undefined) role.isActive = dto.isActive;

    return this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
    return { deleted: true };
  }
}
