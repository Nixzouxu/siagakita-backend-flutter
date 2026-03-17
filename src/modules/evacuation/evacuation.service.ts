import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EvacuationService {
  private readonly logger = new Logger(EvacuationService.name);

  constructor(private prisma: PrismaService) {}

  async findNearby(lat: number, lng: number, radiusKm = 10) {
    try {
      // Try PostGIS query first
      const points = await this.prisma.$queryRaw<any[]>`
        SELECT id, name, latitude, longitude, type, address, capacity, phone, description,
          (ST_DistanceSphere(
            ST_SetSRID(ST_MakePoint(longitude, latitude), 4326),
            ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)
          ) / 1000.0) AS distance_km
        FROM evacuation_points
        WHERE is_active = true
          AND ST_DWithin(
            ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography,
            ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
            ${radiusKm * 1000}
          )
        ORDER BY distance_km
      `;
      return points;
    } catch (error) {
      // Fallback: simple distance calculation without PostGIS
      this.logger.warn('PostGIS query failed, using fallback distance calculation');
      const points = await this.prisma.evacuationPoint.findMany({
        where: { isActive: true },
      });

      return points
        .map(p => ({
          ...p,
          distance_km: this.haversine(lat, lng, p.latitude, p.longitude),
        }))
        .filter(p => p.distance_km <= radiusKm)
        .sort((a, b) => a.distance_km - b.distance_km);
    }
  }

  async findAll() {
    return this.prisma.evacuationPoint.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  private haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}
