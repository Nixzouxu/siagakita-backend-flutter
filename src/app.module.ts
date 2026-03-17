import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';
import configuration from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { SosModule } from './modules/sos/sos.module';
import { LocationModule } from './modules/location/location.module';
import { EmergencyContactsModule } from './modules/emergency-contacts/emergency-contacts.module';
import { WeatherModule } from './modules/weather/weather.module';
import { NewsModule } from './modules/news/news.module';
import { EducationModule } from './modules/education/education.module';
import { NotificationModule } from './modules/notification/notification.module';
import { EvacuationModule } from './modules/evacuation/evacuation.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),

    // Rate limiting
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),

    // BullMQ (Redis-backed job queue)
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
        },
      }),
      inject: [ConfigService],
    }),

    // Database
    DatabaseModule,

    // Feature modules
    AuthModule,
    UsersModule,
    SosModule,
    LocationModule,
    EmergencyContactsModule,
    WeatherModule,
    NewsModule,
    EducationModule,
    NotificationModule,
    EvacuationModule,
    ReportsModule,
    AdminModule,
  ],
})
export class AppModule {}
