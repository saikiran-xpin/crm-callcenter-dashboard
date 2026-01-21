import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
    // Optional override; if not provided, database name will be derived from URI
    database: process.env.MONGODB_DATABASE,
  },
  // Placeholder for future shared secret authentication
  webhook: {
    secret: process.env.WEBHOOK_SECRET || '',
  },
} as const;
