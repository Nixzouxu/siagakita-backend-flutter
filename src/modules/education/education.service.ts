import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EducationService {
  constructor(private prisma: PrismaService) {}

  async findAll(category?: string) {
    const where: any = {};
    if (category) where.category = category;
    return this.prisma.educationContent.findMany({ where, orderBy: { orderIndex: 'asc' } });
  }

  async findById(id: string) {
    return this.prisma.educationContent.findUnique({ where: { id } });
  }

  async create(data: { title: string; content: string; summary?: string; category: string; imageUrl?: string; isOfflineAvailable?: boolean; orderIndex?: number }) {
    return this.prisma.educationContent.create({ data });
  }

  async update(id: string, data: Partial<{ title: string; content: string; summary: string; category: string; imageUrl: string; isOfflineAvailable: boolean; orderIndex: number }>) {
    return this.prisma.educationContent.update({ where: { id }, data });
  }

  async delete(id: string) {
    await this.prisma.educationContent.delete({ where: { id } });
    return { message: 'Konten edukasi dihapus' };
  }
}
