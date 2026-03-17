import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaService } from '../../database/prisma.service';
import { NotificationService } from '../notification/notification.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Processor('sos')
export class SosProcessor {
  private readonly logger = new Logger(SosProcessor.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private config: ConfigService,
  ) {}

  @Process('notify-contacts')
  async handleNotifyContacts(job: Job) {
    const { alertId, userId, userName, userPhone, latitude, longitude, batteryLevel } = job.data;
    this.logger.log(`Processing notify-contacts for alert ${alertId}`);

    // Get user's emergency contacts + system defaults
    const contacts = await this.prisma.emergencyContact.findMany({
      where: { OR: [{ userId }, { isSystemDefault: true }] },
    });

    const message = `SOS! ${userName} butuh bantuan darurat. Lokasi: ${latitude},${longitude}. Baterai: ${batteryLevel || '?'}%. Waktu: ${new Date().toISOString()}`;

    // Send SMS to contacts
    for (const contact of contacts) {
      try {
        await this.sendSms(contact.phone, message, alertId);
      } catch (error) {
        this.logger.error(`SMS failed to ${contact.phone}: ${error.message}`);
      }
    }

    // Send FCM push to users with the contact phone numbers
    // This would notify any registered users who are emergency contacts
    this.logger.log(`Notified ${contacts.length} emergency contacts for alert ${alertId}`);
  }

  @Process('notify-nearby-sar')
  async handleNotifyNearbySar(job: Job) {
    const { alertId, latitude, longitude, radiusKm, userName } = job.data;
    this.logger.log(`Finding SAR officers within ${radiusKm}km of ${latitude},${longitude}`);

    // Use PostGIS to find nearby SAR officers  
    const nearbyOfficers = await this.prisma.$queryRaw<any[]>`
      SELECT id, full_name, fcm_token,
        (ST_DistanceSphere(
          ST_SetSRID(ST_MakePoint(last_longitude, last_latitude), 4326),
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)
        ) / 1000.0) AS distance_km
      FROM users
      WHERE role = 'SAR_OFFICER'
        AND is_active = true
        AND last_latitude IS NOT NULL
        AND last_longitude IS NOT NULL
        AND fcm_token IS NOT NULL
        AND ST_DWithin(
          ST_SetSRID(ST_MakePoint(last_longitude, last_latitude), 4326)::geography,
          ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
          ${radiusKm * 1000}
        )
      ORDER BY distance_km
    `;

    this.logger.log(`Found ${nearbyOfficers.length} SAR officers nearby`);

    // Send FCM to each officer
    for (const officer of nearbyOfficers) {
      if (officer.fcm_token) {
        await this.notificationService.sendPush(
          officer.fcm_token,
          '🚨 SOS ALERT',
          `${userName} membutuhkan bantuan darurat! Jarak: ${officer.distance_km.toFixed(1)}km`,
          { alertId, latitude: String(latitude), longitude: String(longitude), type: 'SOS' },
        );

        // Save notification record
        await this.prisma.notification.create({
          data: {
            userId: officer.id,
            title: '🚨 SOS ALERT',
            body: `${userName} membutuhkan bantuan darurat! Jarak: ${officer.distance_km.toFixed(1)}km`,
            type: 'SOS',
            data: { alertId, latitude, longitude },
          },
        });
      }
    }
  }

  @Process('start-aggressive-tracking')
  async handleAggressiveTracking(job: Job) {
    const { userId, alertId } = job.data;
    this.logger.log(`Starting aggressive tracking for user ${userId}`);

    // Update or create tracking session with 1-minute interval
    const existingSession = await this.prisma.trackingSession.findFirst({
      where: { userId, status: 'ACTIVE' },
    });

    if (existingSession) {
      await this.prisma.trackingSession.update({
        where: { id: existingSession.id },
        data: { intervalSeconds: 60, description: `SOS aggressive tracking - Alert ${alertId}` },
      });
    } else {
      await this.prisma.trackingSession.create({
        data: {
          userId,
          intervalSeconds: 60,
          description: `SOS aggressive tracking - Alert ${alertId}`,
        },
      });
    }
  }

  private async sendSms(phone: string, message: string, alertId: string) {
    const smsLog = await this.prisma.smsLog.create({
      data: { sosAlertId: alertId, phoneTo: phone, message, status: 'PENDING' },
    });

    try {
      const zenzivaKey = this.config.get('sms.zenziva.userKey');
      if (zenzivaKey) {
        // Use Zenziva (Indonesian SMS provider)
        const response = await axios.get(this.config.get('sms.zenziva.apiUrl'), {
          params: {
            userkey: zenzivaKey,
            passkey: this.config.get('sms.zenziva.apiKey'),
            to: phone,
            message: message,
          },
          timeout: 10000,
        });

        await this.prisma.smsLog.update({
          where: { id: smsLog.id },
          data: { status: 'SENT', sentAt: new Date(), providerResponse: JSON.stringify(response.data) },
        });
      } else {
        // Fallback: Log SMS (in production, use Twilio)
        this.logger.warn(`SMS (dry-run) to ${phone}: ${message}`);
        await this.prisma.smsLog.update({
          where: { id: smsLog.id },
          data: { status: 'SENT', sentAt: new Date(), provider: 'DRY_RUN', providerResponse: 'No SMS provider configured' },
        });
      }
    } catch (error) {
      await this.prisma.smsLog.update({
        where: { id: smsLog.id },
        data: { status: 'FAILED', providerResponse: error.message },
      });
      throw error;
    }
  }
}
