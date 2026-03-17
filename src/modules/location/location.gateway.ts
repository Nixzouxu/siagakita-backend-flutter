import { WebSocketGateway, WebSocketServer, SubscribeMessage, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { LocationService } from './location.service';

@WebSocketGateway({ namespace: '/location', cors: { origin: '*' } })
export class LocationGateway {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(LocationGateway.name);

  constructor(private locationService: LocationService) {}

  @SubscribeMessage('location:update')
  async handleLocationUpdate(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    try {
      const userId = data.userId;
      if (!userId) return { error: 'userId required' };

      const location = await this.locationService.saveLocation(userId, data);
      // Broadcast to admin room
      this.server.to('location-admin').emit('location:updated', { userId, ...data });
      return { success: true, id: location.id };
    } catch (error) {
      this.logger.error(`Location update error: ${error.message}`);
      return { error: error.message };
    }
  }

  @SubscribeMessage('location:batch')
  async handleBatchUpdate(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    try {
      const result = await this.locationService.saveBatch(data.userId, { locations: data.locations });
      return { success: true, synced: result.synced };
    } catch (error) {
      this.logger.error(`Batch sync error: ${error.message}`);
      return { error: error.message };
    }
  }

  @SubscribeMessage('join-admin')
  handleJoinAdmin(@ConnectedSocket() client: Socket) {
    client.join('location-admin');
    return { event: 'joined', room: 'location-admin' };
  }
}
