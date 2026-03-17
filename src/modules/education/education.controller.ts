import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { EducationService } from './education.service';
import { UserRole } from '@prisma/client';

@ApiTags('Education')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/education')
export class EducationController {
  constructor(private readonly service: EducationService) {}

  @Get()
  @ApiOperation({ summary: 'List konten edukasi SAR' })
  async findAll(@Query('category') category?: string) { return this.service.findAll(category); }

  @Get(':id')
  @ApiOperation({ summary: 'Detail konten edukasi' })
  async findById(@Param('id') id: string) { return this.service.findById(id); }

  @Post()
  @UseGuards(RolesGuard) @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Tambah konten edukasi (admin)' })
  async create(@Body() dto: any) { return this.service.create(dto); }

  @Put(':id')
  @UseGuards(RolesGuard) @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update konten edukasi (admin)' })
  async update(@Param('id') id: string, @Body() dto: any) { return this.service.update(id, dto); }

  @Delete(':id')
  @UseGuards(RolesGuard) @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Hapus konten edukasi (admin)' })
  async delete(@Param('id') id: string) { return this.service.delete(id); }
}
