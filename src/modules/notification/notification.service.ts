import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private firebaseApp: any = null;

  constructor(private prisma: PrismaService, private config: ConfigService) {
    this.initFirebase();
  }

  private async initFirebase() {
    try {
      const projectId = this.config.get('firebase.projectId');
      if (projectId) {
        const admin = await import('firebase-admin');
        if (!admin.apps.length) {
          this.firebaseApp = admin.initializeApp({
            credential: admin.credential.cert({
              projectId,
              privateKey: this.config.get('firebase.privateKey'),
              clientEmail: this.config.get('firebase.clientEmail'),
            }),
          });
        } else {
          this.firebaseApp = admin.app();
        }
        this.logger.log('Firebase initialized');
      } else {
        this.logger.warn('Firebase not configured - push notifications disabled');
      }
    } catch (error) {
      this.logger.error('Firebase init failed:', error.message);
    }
  }

  async sendPush(fcmToken: string, title: string, body: string, data?: Record<string, string>) {
    if (!this.firebaseApp) {
      this.logger.warn(`FCM (dry-run): ${title} -> ${body}`);
      return { success: true, dryRun: true };
    }

    try {
      const admin = await import('firebase-admin');
      const result = await admin.messaging().send({
        token: fcmToken,
        notification: { title, body },
        data: data || {},
        android: { priority: 'high', notification: { channelId: 'sos_channel', priority: 'max' } },
        apns: { payload: { aps: { alert: { title, body }, sound: 'default', badge: 1 } } },
      });
      return { success: true, messageId: result };
    } catch (error) {
      this.logger.error(`FCM send failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  async registerToken(userId: string, fcmToken: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { fcmToken } });
    return { message: 'FCM token terdaftar' };
  }

  async getUserNotifications(userId: string, page = 1, limit = 20) {
    const [notifications, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId }, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);
    return { notifications, total, unreadCount, page, limit };
  }

  async markAsRead(notificationId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async createNotification(userId: string, title: string, body: string, type: string, data?: any) {
    const notification = await this.prisma.notification.create({
      data: { userId, title, body, type, data },
    });

    // Also send push if user has FCM token
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { fcmToken: true } });
    if (user?.fcmToken) {
      await this.sendPush(user.fcmToken, title, body, data ? { ...data } : undefined);
    }

    return notification;
  }
}
