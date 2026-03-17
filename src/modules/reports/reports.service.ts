import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: { title: string; description: string; category: string; latitude?: number; longitude?: number; images?: string[] }) {
    return this.prisma.report.create({
      data: { userId, ...data, images: data.images || [] },
    });
  }

  async findAll(page = 1, limit = 20, status?: string) {
    const where: any = {};
    if (status) where.status = status;
    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where, skip: (page - 1) * limit, take: limit,
        include: { user: { select: { id: true, fullName: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.count({ where }),
    ]);
    return { reports, total, page, limit };
  }

  async findById(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: { user: { select: { id: true, fullName: true, phone: true, email: true } } },
    });
    if (!report) throw new NotFoundException('Laporan tidak ditemukan');
    return report;
  }

  async getUserReports(userId: string) {
    return this.prisma.report.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async updateStatus(id: string, status: string, adminNotes?: string) {
    return this.prisma.report.update({ where: { id }, data: { status: status as any, adminNotes } });
  }
}
