import { ObjectId, WithId, Document } from 'mongodb';
import { getDatabase } from '../config/index.js';

const COLLECTION_NAME = 'calls';

export interface CallDocument {
  payload: Record<string, unknown>;
  receivedAt: Date;
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  status?: string;
  escalated?: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    recordsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface DashboardMetrics {
  callsToday: number;
  callsThisMonth: number;
  totalCalls: number;
  concurrentCalls: number;
  escalatedCalls: number;
  ticketsCreated: number;
  callsOverTime: Array<{ date: string; calls: number }>;
  statusDistribution: Array<{ status: string; count: number; percentage: number }>;
}

/**
 * Stores incoming webhook payload in MongoDB.
 * Accepts any JSON structure without validation.
 */
export async function storeCallPayload(payload: Record<string, unknown>): Promise<string> {
  const db = getDatabase();
  const collection = db.collection<CallDocument>(COLLECTION_NAME);

  const document: CallDocument = {
    payload,
    receivedAt: new Date(),
  };

  const result = await collection.insertOne(document);
  return result.insertedId.toString();
}

/**
 * Retrieves paginated list of calls from MongoDB.
 */
export async function getCalls(options: PaginationOptions): Promise<PaginatedResult<WithId<CallDocument>>> {
  const db = getDatabase();
  const collection = db.collection<CallDocument>(COLLECTION_NAME);

  const { page, limit, sortBy = 'receivedAt', sortOrder = 'desc', status, escalated } = options;
  const skip = (page - 1) * limit;

  // Build filter
  const filter: Document = {};
  if (status) {
    filter['payload.callStatus'] = status;
  }
  if (escalated !== undefined) {
    filter['payload.escalated'] = escalated;
  }

  // Build sort
  const sort: Document = {};
  if (sortBy === 'receivedAt') {
    sort.receivedAt = sortOrder === 'asc' ? 1 : -1;
  } else {
    sort[`payload.${sortBy}`] = sortOrder === 'asc' ? 1 : -1;
  }

  // Execute queries
  const [calls, totalRecords] = await Promise.all([
    collection.find(filter).sort(sort).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalRecords / limit);

  return {
    data: calls,
    pagination: {
      currentPage: page,
      totalPages,
      totalRecords,
      recordsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

/**
 * Retrieves a single call by ID.
 * Supports MongoDB ObjectId, payload.callId, and payload.interactionId lookup.
 */
export async function getCallById(id: string): Promise<WithId<CallDocument> | null> {
  const db = getDatabase();
  const collection = db.collection<CallDocument>(COLLECTION_NAME);

  try {
    const objectId = new ObjectId(id);
    return await collection.findOne({ _id: objectId });
  } catch {
    // Invalid ObjectId format, try searching by payload.callId first, then payload.interactionId
    const byCallId = await collection.findOne({ 'payload.callId': id });
    if (byCallId) return byCallId;
    
    return await collection.findOne({ 'payload.interactionId': id });
  }
}

/**
 * Retrieves dashboard metrics aggregated from MongoDB.
 */
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const db = getDatabase();
  const collection = db.collection<CallDocument>(COLLECTION_NAME);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Run aggregations in parallel
  const [
    totalCalls,
    callsToday,
    callsThisMonth,
    concurrentCalls,
    escalatedCalls,
    ticketsCreated,
    statusAgg,
    timeSeriesAgg,
  ] = await Promise.all([
    // Total calls
    collection.countDocuments(),

    // Calls today
    collection.countDocuments({ receivedAt: { $gte: startOfToday } }),

    // Calls this month
    collection.countDocuments({ receivedAt: { $gte: startOfMonth } }),

    // Concurrent/ongoing calls
    collection.countDocuments({
      $or: [
        { 'payload.callStatus': 'ongoing' },
        { 'payload.callStatus': 'in_progress' },
        { 'payload.status': 'ongoing' },
        { 'payload.status': 'in_progress' },
      ],
    }),

    // Escalated calls
    collection.countDocuments({
      $or: [
        { 'payload.escalated': true },
        { 'payload.escalationFlag': true },
        { 'payload.callStatus': 'escalated' },
        { 'payload.status': 'escalated' },
      ],
    }),

    // Tickets created
    collection.countDocuments({
      $or: [
        { 'payload.ticketCreated': true },
        { 'payload.ticketCreatedFlag': true },
        { 'payload.ticketId': { $exists: true, $ne: null } },
      ],
    }),

    // Status distribution
    collection.aggregate([
      {
        $group: {
          _id: { $ifNull: ['$payload.callStatus', '$payload.status'] },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]).toArray(),

    // Calls over time (last 14 days)
    collection.aggregate([
      {
        $match: {
          receivedAt: {
            $gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$receivedAt' },
          },
          calls: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).toArray(),
  ]);

  // Format status distribution with percentages
  const statusDistribution = statusAgg.map((item) => ({
    status: String(item._id || 'unknown'),
    count: item.count as number,
    percentage: totalCalls > 0 ? Math.round(((item.count as number) / totalCalls) * 100) : 0,
  }));

  // Format calls over time
  const callsOverTime = timeSeriesAgg.map((item) => ({
    date: item._id as string,
    calls: item.calls as number,
  }));

  return {
    callsToday,
    callsThisMonth,
    totalCalls,
    concurrentCalls,
    escalatedCalls,
    ticketsCreated,
    callsOverTime,
    statusDistribution,
  };
}

/**
 * Creates indexes for optimal query performance.
 */
export async function ensureIndexes(): Promise<void> {
  const db = getDatabase();
  const collection = db.collection<CallDocument>(COLLECTION_NAME);

  await Promise.all([
    collection.createIndex({ receivedAt: -1 }),
    collection.createIndex({ 'payload.interactionId': 1 }),
    collection.createIndex({ 'payload.callStatus': 1 }),
    collection.createIndex({ 'payload.status': 1 }),
    collection.createIndex({ 'payload.escalated': 1 }),
    collection.createIndex({ 'payload.callStartTime': -1 }),
  ]);

  console.log('[Database] Indexes created on calls collection');
}
