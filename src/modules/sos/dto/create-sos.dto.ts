import { IsNumber, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSosDto {
  @ApiProperty({ example: 5.5483, description: 'Latitude lokasi darurat' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 95.3238, description: 'Longitude lokasi darurat' })
  @IsNumber()
  longitude: number;

  @ApiPropertyOptional({ description: 'Altitude dalam meter' })
  @IsOptional() @IsNumber()
  altitude?: number;

  @ApiPropertyOptional({ description: 'Akurasi lokasi dalam meter' })
  @IsOptional() @IsNumber()
  accuracy?: number;

  @ApiPropertyOptional({ example: 75, description: 'Level baterai (0-100)' })
  @IsOptional() @IsInt() @Min(0) @Max(100)
  batteryLevel?: number;

  @ApiPropertyOptional({ example: '4G', description: 'Tipe koneksi: WiFi/4G/3G/2G/None' })
  @IsOptional() @IsString()
  connectionType?: string;

  @ApiPropertyOptional({ example: 'API', description: 'Metode pengiriman: API/SMS' })
  @IsOptional() @IsString()
  deliveryMethod?: string;

  @ApiPropertyOptional({ description: 'Pesan tambahan' })
  @IsOptional() @IsString()
  message?: string;
}
