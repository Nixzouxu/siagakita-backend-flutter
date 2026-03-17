import { Controller, Post, Get, Patch, Param, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { NotificationService } from './notification.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('token')
  @ApiOperation({ summary: 'Register FCM token untuk push notification' })
  async registerToken(@CurrentUser('id') userId: string, @Body('fcmToken') fcmToken: string) {
    return this.notificationService.registerToken(userId, fcmToken);
  }

  @Get()
  @ApiOperation({ summary: 'Get riwayat notifikasi user' })
  async getNotifications(@CurrentUser('id') userId: string, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.notificationService.getUserNotifications(userId, page || 1, limit || 20);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Tandai notifikasi sudah dibaca' })
  async markAsRead(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.notificationService.markAsRead(id, userId);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Tandai semua notifikasi sudah dibaca' })
  async markAllAsRead(@CurrentUser('id') userId: string) {
    return this.notificationService.markAllAsRead(userId);
  }
}
