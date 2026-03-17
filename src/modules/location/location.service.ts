import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UsersService } from '../users/users.service';
import { BatchLocationDto, LocationUpdateDto } from './dto/location.dto';
import { StartTrackingDto } from './dto/tracking.dto';

@Injectable()
export class LocationService {
  private readonly logger = new Logger(LocationService.name);

  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
  ) {}

  async saveLocation(userId: string, dto: LocationUpdateDto) {
    const location = await this.prisma.locationHistory.create({
      data: {
        userId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        altitude: dto.altitude,
        accuracy: dto.accuracy,
        speed: dto.speed,
        heading: dto.heading,
        batteryLevel: dto.batteryLevel,
        connectionType: dto.connectionType,
        sessionId: dto.sessionId,
        recordedAt: dto.recordedAt ? new Date(dto.recordedAt) : new Date(),
      },
    });

    // Update user's last known location
    await this.usersService.updateLastLocation(userId, dto.latitude, dto.longitude);

    // Update tracking session if active
    if (dto.sessionId) {
      await this.prisma.trackingSession.updateMany({
        where: { id: dto.sessionId, userId },
        data: {
          lastLatitude: dto.latitude,
          lastLongitude: dto.longitude,
          lastSignalAt: new Date(),
        },
      });
    }

    return location;
  }

  async saveBatch(userId: string, dto: BatchLocationDto) {
    this.logger.log(`Batch syncing ${dto.locations.length} locations for user ${userId}`);

    const data = dto.locations.map(loc => ({
      userId,
      latitude: loc.latitude,
      longitude: loc.longitude,
      altitude: loc.altitude,
      accuracy: loc.accuracy,
      speed: loc.speed,
      heading: loc.heading,
      batteryLevel: loc.batteryLevel,
      connectionType: loc.connectionType,
      sessionId: loc.sessionId,
      recordedAt: loc.recordedAt ? new Date(loc.recordedAt) : new Date(),
    }));

    const result = await this.prisma.locationHistory.createMany({ data });

    // Update last known location from newest entry
    if (dto.locations.length > 0) {
      const newest = dto.locations[dto.locations.length - 1];
      await this.usersService.updateLastLocation(userId, newest.latitude, newest.longitude);
    }

    return { synced: result.count };
  }

  async getHistory(userId: string, page = 1, limit = 50, sessionId?: string) {
    const where: any = { userId };
    if (sessionId) where.sessionId = sessionId;

    const [locations, total] = await Promise.all([
      this.prisma.locationHistory.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { recordedAt: 'desc' },
      }),
      this.prisma.locationHistory.count({ where }),
    ]);
    return { locations, total, page, limit };
  }

  async startTracking(userId: string, dto: StartTrackingDto) {
    // Stop any existing active session
    await this.prisma.trackingSession.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'STOPPED', endedAt: new Date() },
    });

    return this.prisma.trackingSession.create({
      data: {
        userId,
        intervalSeconds: dto.intervalSeconds || 600,
        description: dto.description || 'Jejak Terakhir tracking session',
      },
    });
  }

  async stopTracking(userId: string, sessionId?: string) {
    const where: any = { userId, status: 'ACTIVE' as any };
    if (sessionId) where.id = sessionId;

    const result = await this.prisma.trackingSession.updateMany({
      where,
      data: { status: 'STOPPED', endedAt: new Date() },
    });
    return { stopped: result.count };
  }

  async getSessions(userId: string) {
    return this.prisma.trackingSession.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: 20,
    });
  }

  async getSession(sessionId: string) {
    const session = await this.prisma.trackingSession.findUnique({
      where: { id: sessionId },
      include: {
        locationHistory: {
          orderBy: { recordedAt: 'asc' },
          select: { latitude: true, longitude: true, recordedAt: true, batteryLevel: true },
        },
      },
    });
    if (!session) throw new NotFoundException('Session tidak ditemukan');
    return session;
  }

  async getActiveSessions() {
    return this.prisma.trackingSession.findMany({
      where: { status: 'ACTIVE' },
      include: {
        user: { select: { id: true, fullName: true, phone: true } },
      },
      orderBy: { startedAt: 'desc' },
    });
  }

  async getLastKnownLocation(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { lastLatitude: true, lastLongitude: true, updatedAt: true, fullName: true },
    });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    const lastLocation = await this.prisma.locationHistory.findFirst({
      where: { userId },
      orderBy: { recordedAt: 'desc' },
    });

    return { user, lastLocation };
  }
}
