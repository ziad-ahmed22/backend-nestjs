import { IsString, IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class TranslatableNameDto {
  @IsString()
  @IsNotEmpty()
  en: string;

  @IsString()
  @IsNotEmpty()
  ar: string;
}

export class TranslatableNameInputDto {
  @ValidateNested()
  @Type(() => TranslatableNameDto)
  name: TranslatableNameDto;
}
