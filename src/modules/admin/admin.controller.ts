import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { UserRole } from '@prisma/client';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('api/v1/admin')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Dashboard stats untuk BASARNAS' })
  async getDashboard() { return this.service.getDashboardStats(); }

  @Get('users')
  @ApiOperation({ summary: 'User management' })
  async getUsers(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.getUsers(page || 1, limit || 20);
  }

  @Get('sms-logs')
  @ApiOperation({ summary: 'Log pengiriman SMS' })
  async getSmsLogs(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.getSmsLogs(page || 1, limit || 20);
  }
}
