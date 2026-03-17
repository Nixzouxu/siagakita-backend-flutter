import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { EmergencyContactsService } from './emergency-contacts.service';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CreateContactDto {
  @ApiProperty({ example: 'Ibu' }) @IsString() name: string;
  @ApiProperty({ example: '+6281234567890' }) @IsString() phone: string;
  @ApiPropertyOptional({ example: 'PERSONAL' }) @IsOptional() @IsString() type?: string;
  @ApiPropertyOptional({ example: 'Mother' }) @IsOptional() @IsString() relationship?: string;
}

@ApiTags('Emergency Contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/contacts')
export class EmergencyContactsController {
  constructor(private readonly service: EmergencyContactsService) {}

  @Get()
  @ApiOperation({ summary: 'Get semua kontak darurat user + system defaults' })
  async getAll(@CurrentUser('id') userId: string) {
    return this.service.getAllContacts(userId);
  }

  @Get('defaults')
  @ApiOperation({ summary: 'Get kontak darurat default (BASARNAS, Polisi, dll)' })
  async getDefaults() {
    return this.service.getSystemDefaults();
  }

  @Post()
  @ApiOperation({ summary: 'Tambah kontak darurat' })
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateContactDto) {
    return this.service.create(userId, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update kontak darurat' })
  async update(@Param('id') id: string, @CurrentUser('id') userId: string, @Body() dto: CreateContactDto) {
    return this.service.update(id, userId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus kontak darurat' })
  async delete(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.service.delete(id, userId);
  }
}
