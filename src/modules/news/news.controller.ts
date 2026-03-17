import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { NewsService } from './news.service';

@ApiTags('News')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  @ApiOperation({ summary: 'Get berita terbaru' })
  async getLatest(@Query('page') page?: number, @Query('limit') limit?: number, @Query('category') category?: string) {
    return this.newsService.getLatest(page || 1, limit || 20, category);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get detail berita' })
  async findById(@Param('id') id: string) {
    return this.newsService.findById(id);
  }
}
