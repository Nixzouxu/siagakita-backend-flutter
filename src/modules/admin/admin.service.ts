import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers, totalSosAlerts, activeSos, totalTrackingSessions,
      activeTracking, totalReports, pendingReports, totalSmsLogs,
    ] = await Promise.all([
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.sosAlert.count(),
      this.prisma.sosAlert.count({ where: { status: 'ACTIVE' } }),
      this.prisma.trackingSession.count(),
      this.prisma.trackingSession.count({ where: { status: 'ACTIVE' } }),
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.smsLog.count(),
    ]);

    // Recent SOS stats
    const recentSos = await this.prisma.sosAlert.findMany({
      take: 5, orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true } } },
    });

    // Average response time
    const avgResponse = await this.prisma.sosAlert.aggregate({
      _avg: { responseTimeMs: true },
      where: { responseTimeMs: { not: null } },
    });

    return {
      users: { total: totalUsers },
      sos: { total: totalSosAlerts, active: activeSos, avgResponseMs: avgResponse._avg.responseTimeMs, recent: recentSos },
      tracking: { total: totalTrackingSessions, active: activeTracking },
      reports: { total: totalReports, pending: pendingReports },
      sms: { total: totalSmsLogs },
    };
  }

  async getUsers(page = 1, limit = 20) {
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip: (page - 1) * limit, take: limit,
        select: { id: true, email: true, fullName: true, phone: true, role: true, isActive: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { users, total, page, limit };
  }

  async getSmsLogs(page = 1, limit = 20) {
    const [logs, total] = await Promise.all([
      this.prisma.smsLog.findMany({
        skip: (page - 1) * limit, take: limit,
        include: { sosAlert: { select: { id: true, userId: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.smsLog.count(),
    ]);
    return { logs, total, page, limit };
  }
}
