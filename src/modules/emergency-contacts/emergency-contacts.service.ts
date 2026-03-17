import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EmergencyContactsService {
  constructor(private prisma: PrismaService) {}

  async getUserContacts(userId: string) {
    return this.prisma.emergencyContact.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSystemDefaults() {
    return this.prisma.emergencyContact.findMany({
      where: { isSystemDefault: true },
      orderBy: { type: 'asc' },
    });
  }

  async getAllContacts(userId: string) {
    const [userContacts, systemDefaults] = await Promise.all([
      this.getUserContacts(userId),
      this.getSystemDefaults(),
    ]);
    return { userContacts, systemDefaults };
  }

  async create(userId: string, data: { name: string; phone: string; type?: string; relationship?: string }) {
    return this.prisma.emergencyContact.create({
      data: { userId, ...data },
    });
  }

  async update(id: string, userId: string, data: { name?: string; phone?: string; type?: string; relationship?: string }) {
    const contact = await this.prisma.emergencyContact.findFirst({ where: { id, userId } });
    if (!contact) throw new NotFoundException('Kontak tidak ditemukan');
    return this.prisma.emergencyContact.update({ where: { id }, data });
  }

  async delete(id: string, userId: string) {
    const contact = await this.prisma.emergencyContact.findFirst({ where: { id, userId } });
    if (!contact) throw new NotFoundException('Kontak tidak ditemukan');
    await this.prisma.emergencyContact.delete({ where: { id } });
    return { message: 'Kontak dihapus' };
  }
}
