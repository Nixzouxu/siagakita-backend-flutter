import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ReportsService } from './reports.service';
import { UserRole } from '@prisma/client';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Buat laporan baru' })
  async create(@CurrentUser('id') userId: string, @Body() dto: any) {
    return this.service.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List laporan' })
  async findAll(@Query('page') page?: number, @Query('limit') limit?: number, @Query('status') status?: string) {
    return this.service.findAll(page || 1, limit || 20, status);
  }

  @Get('my')
  @ApiOperation({ summary: 'List laporan milik user' })
  async getUserReports(@CurrentUser('id') userId: string) {
    return this.service.getUserReports(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail laporan' })
  async findById(@Param('id') id: string) { return this.service.findById(id); }

  @Patch(':id/status')
  @UseGuards(RolesGuard) @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update status laporan (admin)' })
  async updateStatus(@Param('id') id: string, @Body() dto: { status: string; adminNotes?: string }) {
    return this.service.updateStatus(id, dto.status, dto.adminNotes);
  }
}
