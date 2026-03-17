import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { EvacuationService } from './evacuation.service';

@ApiTags('Evacuation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/evacuation')
export class EvacuationController {
  constructor(private readonly service: EvacuationService) {}

  @Get('points')
  @ApiOperation({ summary: 'Cari titik evakuasi terdekat' })
  @ApiQuery({ name: 'lat', type: Number, example: 5.5483 })
  @ApiQuery({ name: 'lng', type: Number, example: 95.3238 })
  @ApiQuery({ name: 'radius', type: Number, required: false, example: 10 })
  async findNearby(@Query('lat') lat: string, @Query('lng') lng: string, @Query('radius') radius?: string) {
    return this.service.findNearby(parseFloat(lat), parseFloat(lng), radius ? parseFloat(radius) : 10);
  }

  @Get('all')
  @ApiOperation({ summary: 'List semua titik evakuasi' })
  async findAll() { return this.service.findAll(); }
}
