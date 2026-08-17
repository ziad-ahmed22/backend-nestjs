import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Activity } from '../../common/entities/activity.entity.js';
import { CreateActivityDto, UpdateActivityDto } from './dto/activity.dto.js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
  ) {}

  async findAll(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const [data, total] = await this.activityRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const activity = await this.activityRepository.findOne({ where: { id } });
    if (!activity) {
      throw new NotFoundException(`Activity with ID ${id} not found`);
    }
    return activity;
  }

  async create(dto: CreateActivityDto) {
    const activity = this.activityRepository.create(dto);
    return this.activityRepository.save(activity);
  }

  async update(id: number, dto: UpdateActivityDto) {
    const activity = await this.findOne(id);
    Object.assign(activity, dto);
    return this.activityRepository.save(activity);
  }

  async remove(id: number) {
    const activity = await this.findOne(id);
    await this.activityRepository.remove(activity);
    return { deleted: true };
  }
}
