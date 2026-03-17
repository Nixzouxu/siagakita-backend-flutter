import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class StartTrackingDto {
  @ApiPropertyOptional({ default: 600, description: 'Interval tracking dalam detik (default 10 menit)' })
  @IsOptional() @IsInt() @Min(10)
  intervalSeconds?: number;

  @ApiPropertyOptional({ description: 'Deskripsi sesi tracking' })
  @IsOptional() @IsString()
  description?: string;
}
