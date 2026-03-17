import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../database/prisma.service';
import { ConfigService } from '@nestjs/config';
import { CreateSosDto } from './dto/create-sos.dto';
import { SosGateway } from './sos.gateway';

@Injectable()
export class SosService {
  private readonly logger = new Logger(SosService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private sosGateway: SosGateway,
    @InjectQueue('sos') private sosQueue: Queue,
  ) {}

  async createAlert(userId: string, dto: CreateSosDto) {
    const startTime = Date.now();
    this.logger.warn(`🚨 SOS ALERT from user ${userId}`);

    // 1. Save to DB immediately
    const alert = await this.prisma.sosAlert.create({
      data: {
        userId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        altitude: dto.altitude,
        accuracy: dto.accuracy,
        batteryLevel: dto.batteryLevel,
        connectionType: dto.connectionType,
        deliveryMethod: dto.deliveryMethod || 'API',
        message: dto.message,
      },
      include: {
        user: {
          select: { id: true, fullName: true, phone: true, email: true },
        },
      },
    });

    // 2. WebSocket broadcast to admin (immediate)
    this.sosGateway.broadcastNewSos(alert);

    // 3. Queue async jobs (parallel)
    await Promise.all([
      this.sosQueue.add('notify-contacts', {
        alertId: alert.id,
        userId,
        userName: alert.user.fullName,
        userPhone: alert.user.phone,
        latitude: dto.latitude,
        longitude: dto.longitude,
        batteryLevel: dto.batteryLevel,
      }, { priority: 1, attempts: 3 }),

      this.sosQueue.add('notify-nearby-sar', {
        alertId: alert.id,
        latitude: dto.latitude,
        longitude: dto.longitude,
        radiusKm: this.config.get('sos.nearbyRadiusKm'),
        userName: alert.user.fullName,
      }, { priority: 1, attempts: 3 }),

      this.sosQueue.add('start-aggressive-tracking', {
        userId,
        alertId: alert.id,
      }, { priority: 2 }),
    ]);

    // 4. Log response time
    const responseTimeMs = Date.now() - startTime;
    await this.prisma.sosAlert.update({
      where: { id: alert.id },
      data: { responseTimeMs },
    });

    const threshold = this.config.get('sos.responseThresholdMs');
    if (responseTimeMs > threshold) {
      this.logger.error(`⚠️ SOS response time ${responseTimeMs}ms exceeds threshold ${threshold}ms!`);
    } else {
      this.logger.log(`✅ SOS alert created in ${responseTimeMs}ms`);
    }

    return { ...alert, responseTimeMs };
  }

  async findAll(page = 1, limit = 20, status?: string) {
    const where = status ? { status: status as any } : {};
    const [alerts, total] = await Promise.all([
      this.prisma.sosAlert.findMany({
        where, skip: (page - 1) * limit, take: limit,
        include: {
          user: { select: { id: true, fullName: true, phone: true, email: true } },
          responder: { select: { id: true, fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.sosAlert.count({ where }),
    ]);
    return { alerts, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string) {
    const alert = await this.prisma.sosAlert.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, fullName: true, phone: true, email: true } },
        responder: { select: { id: true, fullName: true } },
        smsLogs: true,
      },
    });
    if (!alert) throw new NotFoundException('SOS alert tidak ditemukan');
    return alert;
  }

  async respondToAlert(alertId: string, responderId: string) {
    const alert = await this.prisma.sosAlert.update({
      where: { id: alertId },
      data: { status: 'RESPONDED', respondedBy: responderId },
      include: { user: { select: { id: true, fullName: true } } },
    });
    this.sosGateway.broadcastSosUpdate(alert);
    return alert;
  }

  async resolveAlert(alertId: string) {
    const alert = await this.prisma.sosAlert.update({
      where: { id: alertId },
      data: { status: 'RESOLVED', resolvedAt: new Date() },
      include: { user: { select: { id: true, fullName: true } } },
    });
    this.sosGateway.broadcastSosUpdate(alert);
    return alert;
  }

  async getUserAlerts(userId: string) {
    return this.prisma.sosAlert.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }
}
