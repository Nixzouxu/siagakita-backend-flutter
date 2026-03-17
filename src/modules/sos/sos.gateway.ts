import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ namespace: '/sos', cors: { origin: '*' } })
export class SosGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(SosGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to SOS: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected from SOS: ${client.id}`);
  }

  @SubscribeMessage('join-admin')
  handleJoinAdmin(client: Socket) {
    client.join('sos-admin');
    this.logger.log(`Client ${client.id} joined sos-admin room`);
    return { event: 'joined', data: 'sos-admin' };
  }

  broadcastNewSos(alert: any) {
    this.server.to('sos-admin').emit('sos:new', alert);
    this.logger.warn(`🚨 SOS broadcast: ${alert.id}`);
  }

  broadcastSosUpdate(alert: any) {
    this.server.to('sos-admin').emit('sos:update', alert);
  }
}
