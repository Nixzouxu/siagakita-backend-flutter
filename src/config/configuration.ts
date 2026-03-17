export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  
  database: {
    url: process.env.DATABASE_URL,
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-me',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },

  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  },

  sms: {
    zenziva: {
      apiUrl: process.env.ZENZIVA_API_URL || 'https://console.zenziva.net/wareguler/api',
      userKey: process.env.ZENZIVA_USER_KEY,
      apiKey: process.env.ZENZIVA_API_KEY,
    },
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      fromNumber: process.env.TWILIO_FROM_NUMBER,
    },
    basarnasSmsCenter: process.env.BASARNAS_SMS_CENTER || '+628112022',
  },

  weather: {
    apiKey: process.env.OPENWEATHERMAP_API_KEY,
    cacheTtl: parseInt(process.env.WEATHER_CACHE_TTL, 10) || 1800,
  },

  news: {
    apiKey: process.env.NEWS_API_KEY,
    cacheTtl: parseInt(process.env.NEWS_CACHE_TTL, 10) || 900,
  },

  sos: {
    responseThresholdMs: parseInt(process.env.SOS_RESPONSE_THRESHOLD_MS, 10) || 5000,
    nearbyRadiusKm: parseInt(process.env.NEARBY_SAR_RADIUS_KM, 10) || 50,
  },

  tracking: {
    normalInterval: parseInt(process.env.TRACKING_INTERVAL_NORMAL, 10) || 600,
    aggressiveInterval: parseInt(process.env.TRACKING_INTERVAL_AGGRESSIVE, 10) || 60,
    bufferFlushInterval: parseInt(process.env.LOCATION_BUFFER_FLUSH_INTERVAL, 10) || 30000,
  },
});
