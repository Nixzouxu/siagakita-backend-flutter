import { Controller, Post, Get, Param, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { LocationService } from './location.service';
import { BatchLocationDto } from './dto/location.dto';
import { StartTrackingDto } from './dto/tracking.dto';
import { UserRole } from '@prisma/client';

@ApiTags('Location')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post('location/batch')
  @ApiOperation({ summary: 'Sync batch lokasi (untuk offline sync)' })
  async batchSync(@CurrentUser('id') userId: string, @Body() dto: BatchLocationDto) {
    return this.locationService.saveBatch(userId, dto);
  }

  @Get('location/history')
  @ApiOperation({ summary: 'Get riwayat lokasi user' })
  async getHistory(
    @CurrentUser('id') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sessionId') sessionId?: string,
  ) {
    return this.locationService.getHistory(userId, page || 1, limit || 50, sessionId);
  }

  @Post('tracking/start')
  @ApiOperation({ summary: 'Mulai tracking session (Jejak Terakhir)' })
  async startTracking(@CurrentUser('id') userId: string, @Body() dto: StartTrackingDto) {
    return this.locationService.startTracking(userId, dto);
  }

  @Post('tracking/stop')
  @ApiOperation({ summary: 'Hentikan tracking session' })
  async stopTracking(@CurrentUser('id') userId: string, @Query('sessionId') sessionId?: string) {
    return this.locationService.stopTracking(userId, sessionId);
  }

  @Get('tracking/sessions')
  @ApiOperation({ summary: 'List tracking sessions user' })
  async getSessions(@CurrentUser('id') userId: string) {
    return this.locationService.getSessions(userId);
  }

  @Get('tracking/:sessionId')
  @ApiOperation({ summary: 'Detail tracking session dengan path' })
  async getSession(@Param('sessionId') sessionId: string) {
    return this.locationService.getSession(sessionId);
  }

  @Get('admin/tracking/active')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SAR_OFFICER)
  @ApiOperation({ summary: 'List semua tracking sessions aktif (admin)' })
  async getActiveSessions() {
    return this.locationService.getActiveSessions();
  }

  @Get('admin/tracking/:userId/last')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SAR_OFFICER)
  @ApiOperation({ summary: 'Lokasi terakhir user (admin)' })
  async getLastKnownLocation(@Param('userId') userId: string) {
    return this.locationService.getLastKnownLocation(userId);
  }
}
