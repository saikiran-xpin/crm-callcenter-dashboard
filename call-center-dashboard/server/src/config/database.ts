import { MongoClient, Db } from 'mongodb';
import { config } from './env.js';

let client: MongoClient | null = null;
let db: Db | null = null;

function extractDatabaseName(uri: string): string | null {
  // Match mongodb://.../<dbName>[?params] or mongodb+srv://.../<dbName>[?params]
  const match = uri.match(/mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i);
  if (match && match[1] && match[1].trim().length > 0) {
    return match[1];
  }
  return null;
}

export async function connectToDatabase(): Promise<Db> {
  if (db) {
    return db;
  }

  try {
    client = new MongoClient(config.mongodb.uri);
    await client.connect();
    const derivedName = extractDatabaseName(config.mongodb.uri);
    const dbName = config.mongodb.database || derivedName || 'crm_analytics';
    db = client.db(dbName);

    console.log(`[Database] Connected to MongoDB: ${db.databaseName}`);
    return db;
  } catch (error) {
    console.error('[Database] Connection failed:', error);
    throw error;
  }
}

export function getDatabase(): Db {
  if (!db) {
    throw new Error('Database not initialized. Call connectToDatabase() first.');
  }
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('[Database] Connection closed');
  }
}
