import { Controller, Post, Get, Patch, Param, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SosService } from './sos.service';
import { CreateSosDto } from './dto/create-sos.dto';
import { UserRole } from '@prisma/client';

@ApiTags('SOS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/sos')
export class SosController {
  constructor(private readonly sosService: SosService) {}

  @Post()
  @ApiOperation({ summary: 'Kirim SOS alert darurat (target < 5 detik)' })
  async createAlert(@CurrentUser('id') userId: string, @Body() dto: CreateSosDto) {
    return this.sosService.createAlert(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List SOS alerts' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ) {
    return this.sosService.findAll(page || 1, limit || 20, status);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get SOS alerts milik user' })
  async getUserAlerts(@CurrentUser('id') userId: string) {
    return this.sosService.getUserAlerts(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get detail SOS alert' })
  async findById(@Param('id') id: string) {
    return this.sosService.findById(id);
  }

  @Patch(':id/respond')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SAR_OFFICER, UserRole.ADMIN)
  @ApiOperation({ summary: 'SAR officer merespon SOS' })
  async respond(@Param('id') id: string, @CurrentUser('id') responderId: string) {
    return this.sosService.respondToAlert(id, responderId);
  }

  @Patch(':id/resolve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SAR_OFFICER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Resolve/tutup SOS alert' })
  async resolve(@Param('id') id: string) {
    return this.sosService.resolveAlert(id);
  }
}
