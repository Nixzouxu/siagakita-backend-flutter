import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { WeatherService } from './weather.service';

@ApiTags('Weather')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get()
  @ApiOperation({ summary: 'Get cuaca saat ini berdasarkan lokasi' })
  @ApiQuery({ name: 'lat', type: Number, example: 5.5483 })
  @ApiQuery({ name: 'lng', type: Number, example: 95.3238 })
  async getCurrentWeather(@Query('lat') lat: string, @Query('lng') lng: string) {
    return this.weatherService.getCurrentWeather(parseFloat(lat), parseFloat(lng));
  }

  @Get('forecast')
  @ApiOperation({ summary: 'Get prakiraan cuaca 5 hari' })
  @ApiQuery({ name: 'lat', type: Number, example: 5.5483 })
  @ApiQuery({ name: 'lng', type: Number, example: 95.3238 })
  async getForecast(@Query('lat') lat: string, @Query('lng') lng: string) {
    return this.weatherService.getForecast(parseFloat(lat), parseFloat(lng));
  }
}
