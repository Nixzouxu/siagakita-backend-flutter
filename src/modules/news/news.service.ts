import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import axios from 'axios';

@Injectable()
export class NewsService {
  private readonly logger = new Logger(NewsService.name);
  private lastFetch: Date = null;

  constructor(private prisma: PrismaService, private config: ConfigService) {}

  async getLatest(page = 1, limit = 20, category?: string) {
    // Refresh from API if stale
    const ttl = this.config.get('news.cacheTtl') || 900;
    if (!this.lastFetch || Date.now() - this.lastFetch.getTime() > ttl * 1000) {
      await this.fetchFromApi();
    }

    const where: any = {};
    if (category) where.category = category;

    const [articles, total] = await Promise.all([
      this.prisma.newsArticle.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { publishedAt: 'desc' },
      }),
      this.prisma.newsArticle.count({ where }),
    ]);
    return { articles, total, page, limit };
  }

  async findById(id: string) {
    return this.prisma.newsArticle.findUnique({ where: { id } });
  }

  private async fetchFromApi() {
    const apiKey = this.config.get('news.apiKey');

    try {
      let articles: any[];
      if (apiKey) {
        const response = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: 'bencana OR SAR OR BASARNAS OR gempa OR tsunami OR banjir',
            language: 'id', sortBy: 'publishedAt', pageSize: 30,
            apiKey,
          },
          timeout: 10000,
        });
        articles = response.data.articles || [];
      } else {
        articles = this.getMockNews();
      }

      for (const article of articles) {
        const sourceUrl = article.url || article.sourceUrl;
        if (!sourceUrl) continue;

        await this.prisma.newsArticle.upsert({
          where: { id: this.hashUrl(sourceUrl) },
          update: {},
          create: {
            id: this.hashUrl(sourceUrl),
            title: article.title || 'Untitled',
            description: article.description,
            content: article.content,
            sourceName: article.source?.name || article.sourceName,
            sourceUrl,
            imageUrl: article.urlToImage || article.imageUrl,
            category: 'disaster',
            publishedAt: new Date(article.publishedAt || Date.now()),
          },
        });
      }

      this.lastFetch = new Date();
      this.logger.log(`Fetched ${articles.length} news articles`);
    } catch (error) {
      this.logger.error(`News API error: ${error.message}`);
      // Insert mock data if no articles exist
      const count = await this.prisma.newsArticle.count();
      if (count === 0) {
        for (const article of this.getMockNews()) {
          await this.prisma.newsArticle.create({
            data: {
              title: article.title,
              description: article.description,
              content: article.content,
              sourceName: article.sourceName,
              sourceUrl: article.url,
              imageUrl: article.imageUrl,
              category: 'disaster',
              publishedAt: new Date(article.publishedAt),
            },
          });
        }
      }
      this.lastFetch = new Date();
    }
  }

  private hashUrl(url: string): string {
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      const chr = url.charCodeAt(i);
      hash = ((hash << 5) - hash) + chr;
      hash |= 0;
    }
    return `news-${Math.abs(hash).toString(36)}`;
  }

  private getMockNews() {
    return [
      {
        title: 'BASARNAS Lakukan Latihan SAR di Perairan Aceh',
        description: 'Tim BASARNAS Banda Aceh melakukan latihan pencarian dan pertolongan rutin di perairan Aceh.',
        content: 'Tim Search and Rescue BASARNAS melakukan latihan berkala yang melibatkan 50 personel untuk meningkatkan kesiapsiagaan dalam operasi pencarian dan pertolongan di laut.',
        sourceName: 'BASARNAS', url: 'https://basarnas.go.id/latihan-sar-aceh',
        imageUrl: null, publishedAt: new Date().toISOString(),
      },
      {
        title: 'Peringatan Dini Cuaca Ekstrem di Wilayah Aceh',
        description: 'BMKG mengeluarkan peringatan dini potensi cuaca ekstrem di wilayah Aceh.',
        content: 'Badan Meteorologi, Klimatologi, dan Geofisika mengeluarkan peringatan dini potensi hujan lebat disertai petir dan angin kencang di beberapa wilayah Aceh.',
        sourceName: 'BMKG', url: 'https://bmkg.go.id/cuaca-aceh',
        imageUrl: null, publishedAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        title: 'Tim SAR Berhasil Evakuasi Pendaki di Gunung Seulawah',
        description: 'Tim SAR berhasil mengevakuasi 3 pendaki yang tersesat di Gunung Seulawah Agam.',
        content: 'Operasi pencarian dan pertolongan yang melibatkan tim BASARNAS dan relawan berhasil menyelamatkan 3 pendaki yang hilang kontak selama 2 hari.',
        sourceName: 'Detik', url: 'https://detik.com/evakuasi-gunung-seulawah',
        imageUrl: null, publishedAt: new Date(Date.now() - 7200000).toISOString(),
      },
    ];
  }
}
