import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import axios from 'axios';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor(private prisma: PrismaService, private config: ConfigService) {}

  async getCurrentWeather(lat: number, lng: number) {
    // Check cache first
    const cached = await this.prisma.weatherCache.findFirst({
      where: {
        latitude: { gte: lat - 0.01, lte: lat + 0.01 },
        longitude: { gte: lng - 0.01, lte: lng + 0.01 },
        type: 'current',
        expiresAt: { gt: new Date() },
      },
    });
    if (cached) return cached.data;

    const apiKey = this.config.get('weather.apiKey');
    if (!apiKey) {
      return this.getMockWeather(lat, lng, 'current');
    }

    try {
      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: { lat, lon: lng, appid: apiKey, units: 'metric', lang: 'id' },
        timeout: 5000,
      });

      const ttl = this.config.get('weather.cacheTtl') || 1800;
      await this.prisma.weatherCache.create({
        data: {
          latitude: lat, longitude: lng, type: 'current',
          data: response.data,
          expiresAt: new Date(Date.now() + ttl * 1000),
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Weather API error: ${error.message}`);
      return this.getMockWeather(lat, lng, 'current');
    }
  }

  async getForecast(lat: number, lng: number) {
    const cached = await this.prisma.weatherCache.findFirst({
      where: {
        latitude: { gte: lat - 0.01, lte: lat + 0.01 },
        longitude: { gte: lng - 0.01, lte: lng + 0.01 },
        type: 'forecast',
        expiresAt: { gt: new Date() },
      },
    });
    if (cached) return cached.data;

    const apiKey = this.config.get('weather.apiKey');
    if (!apiKey) {
      return this.getMockWeather(lat, lng, 'forecast');
    }

    try {
      const response = await axios.get(`${this.baseUrl}/forecast`, {
        params: { lat, lon: lng, appid: apiKey, units: 'metric', lang: 'id' },
        timeout: 5000,
      });

      const ttl = this.config.get('weather.cacheTtl') || 1800;
      await this.prisma.weatherCache.create({
        data: {
          latitude: lat, longitude: lng, type: 'forecast',
          data: response.data,
          expiresAt: new Date(Date.now() + ttl * 1000),
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Forecast API error: ${error.message}`);
      return this.getMockWeather(lat, lng, 'forecast');
    }
  }

  private getMockWeather(lat: number, lng: number, type: string) {
    if (type === 'current') {
      return {
        coord: { lat, lon: lng },
        weather: [{ id: 802, main: 'Clouds', description: 'berawan', icon: '03d' }],
        main: { temp: 28, feels_like: 32, humidity: 78, pressure: 1010 },
        wind: { speed: 3.5, deg: 180 },
        visibility: 10000,
        name: 'Banda Aceh',
        dt: Math.floor(Date.now() / 1000),
        _mock: true,
      };
    }
    return {
      list: Array.from({ length: 8 }, (_, i) => ({
        dt: Math.floor(Date.now() / 1000) + i * 10800,
        main: { temp: 26 + Math.random() * 4, humidity: 70 + Math.random() * 20 },
        weather: [{ main: 'Clouds', description: 'berawan', icon: '03d' }],
        wind: { speed: 2 + Math.random() * 3 },
      })),
      city: { name: 'Banda Aceh', coord: { lat, lon: lng } },
      _mock: true,
    };
  }
}
