import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './common/entities/user.entity.js';
import { Role } from './common/entities/role.entity.js';
import { Permission } from './common/entities/permission.entity.js';
import { Activity } from './common/entities/activity.entity.js';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger('SeedService');

  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  private async seed() {
    const permissionCount = await this.permissionRepo.count();
    if (permissionCount > 0) {
      this.logger.log('Database already seeded, skipping...');
      return;
    }

    this.logger.log('Seeding permissions...');

    const permissionSlugs = [
      'users.read',
      'users.create',
      'users.update',
      'users.delete',
      'roles.read',
      'roles.create',
      'roles.update',
      'roles.delete',
      'permissions.read',
      'permissions.create',
      'permissions.update',
      'permissions.delete',
      'activities.read',
      'activities.create',
      'activities.update',
      'activities.delete',
      'audit-logs.read',
      'error-logs.read',
    ];

    const permissions: Permission[] = [];
    for (const slug of permissionSlugs) {
      const [module] = slug.split('.');
      const perm = this.permissionRepo.create({
        name: { en: `${module} ${module}`, ar: `${module} ${module}` },
        slug,
        description: `${slug} permission`,
      });
      permissions.push(await this.permissionRepo.save(perm));
    }

    this.logger.log('Seeding roles...');
    const superAdminRole = this.roleRepo.create({
      name: { en: 'Super Admin', ar: 'super admin' },
      slug: 'super_admin',
      permissions,
    });
    const savedSuperAdmin = await this.roleRepo.save(superAdminRole);

    const adminRole = this.roleRepo.create({
      name: { en: 'Admin', ar: 'admin' },
      slug: 'admin',
      permissions: permissions.filter(
        (p) =>
          !p.slug.startsWith('audit-logs') && !p.slug.startsWith('error-logs'),
      ),
    });
    await this.roleRepo.save(adminRole);

    const userRole = this.roleRepo.create({
      name: { en: 'User', ar: 'user' },
      slug: 'user',
      permissions: permissions.filter((p) => p.slug.endsWith('.read')),
    });
    await this.roleRepo.save(userRole);

    this.logger.log('Seeding admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = this.userRepo.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@example.com',
      password: hashedPassword,
      roleId: savedSuperAdmin.id,
    });
    await this.userRepo.save(admin);

    this.logger.log('Seeding activities...');
    const activities = [
      {
        name: { en: 'Food Export', ar: 'تصدير الغذاء' },
        description: { en: 'Food export activities', ar: 'أنشطة تصدير الغذاء' },
      },
      {
        name: { en: 'Quality Control', ar: 'مراقبة الجودة' },
        description: {
          en: 'Quality control processes',
          ar: 'عمليات مراقبة الجودة',
        },
      },
      {
        name: { en: 'Certification', ar: 'شهادات' },
        description: { en: 'Export certification', ar: 'شهادات التصدير' },
      },
    ];

    for (const activity of activities) {
      await this.activityRepo.save(this.activityRepo.create(activity));
    }

    this.logger.log('Seeding completed!');
  }
}
