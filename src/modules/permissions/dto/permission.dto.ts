import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { TranslatableNameDto } from '../../../common/dto/translatable-name.dto.js';

export class CreatePermissionDto {
  @IsNotEmpty()
  name: TranslatableNameDto;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePermissionDto {
  @IsOptional()
  @IsNotEmpty()
  name?: TranslatableNameDto;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
