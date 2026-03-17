import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { SosService } from './sos.service';
import { SosController } from './sos.controller';
import { SosGateway } from './sos.gateway';
import { SosProcessor } from './sos.processor';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'sos' }),
    NotificationModule,
  ],
  controllers: [SosController],
  providers: [SosService, SosGateway, SosProcessor],
  exports: [SosService],
})
export class SosModule {}
