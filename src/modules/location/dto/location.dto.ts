import { IsNumber, IsOptional, IsString, IsInt, IsArray, ValidateNested, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LocationUpdateDto {
  @ApiProperty({ example: 5.5483 }) @IsNumber() latitude: number;
  @ApiProperty({ example: 95.3238 }) @IsNumber() longitude: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() altitude?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() accuracy?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() speed?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() heading?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() batteryLevel?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() connectionType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() sessionId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() recordedAt?: string;
}

export class BatchLocationDto {
  @ApiProperty({ type: [LocationUpdateDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LocationUpdateDto)
  locations: LocationUpdateDto[];
}
