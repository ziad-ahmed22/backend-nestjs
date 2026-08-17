import { IsNotEmpty, IsOptional, IsBoolean, IsString } from 'class-validator';
import { TranslatableNameDto } from '../../../common/dto/translatable-name.dto.js';

export class CreateActivityDto {
  @IsNotEmpty()
  name: TranslatableNameDto;

  @IsOptional()
  description?: TranslatableNameDto;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateActivityDto {
  @IsOptional()
  @IsNotEmpty()
  name?: TranslatableNameDto;

  @IsOptional()
  description?: TranslatableNameDto;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
