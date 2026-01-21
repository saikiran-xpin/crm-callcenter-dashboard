import { Request, Response } from 'express';
import {
  getCalls,
  getCallById,
  getDashboardMetrics,
  PaginationOptions,
} from '../services/calls.service.js';

/**
 * GET /crm/api/dashboard/metrics
 *
 * Returns aggregated dashboard metrics from MongoDB.
 */
export async function handleGetMetrics(_req: Request, res: Response): Promise<void> {
  try {
    const metrics = await getDashboardMetrics();

    res.status(200).json({
      success: true,
      data: metrics,
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[API] Error fetching metrics:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve dashboard metrics',
      },
    });
  }
}

/**
 * GET /crm/api/calls
 *
 * Returns paginated list of calls from MongoDB.
 *
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Records per page (default: 25, max: 100)
 * - sortBy: Field to sort by (default: receivedAt)
 * - sortOrder: asc or desc (default: desc)
 * - status: Filter by call status
 * - escalated: Filter by escalation flag (true/false)
 */
export async function handleGetCalls(req: Request, res: Response): Promise<void> {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 25));
    const sortBy = (req.query.sortBy as string) || 'receivedAt';
    const sortOrder = (req.query.sortOrder as string) === 'asc' ? 'asc' : 'desc';
    const status = req.query.status as string | undefined;
    const escalated = req.query.escalated === 'true' ? true : req.query.escalated === 'false' ? false : undefined;

    const options: PaginationOptions = {
      page,
      limit,
      sortBy,
      sortOrder,
      status,
      escalated,
    };

    const result = await getCalls(options);

    // Transform data to match expected frontend format
    const calls = result.data.map((doc) => ({
      _id: doc._id.toString(),
      ...doc.payload,
      receivedAt: doc.receivedAt.toISOString(),
    }));

    res.status(200).json({
      success: true,
      data: { calls },
      meta: {
        timestamp: new Date().toISOString(),
        pagination: result.pagination,
      },
    });
  } catch (error) {
    console.error('[API] Error fetching calls:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve calls',
      },
    });
  }
}

/**
 * GET /crm/api/calls/:id
 *
 * Returns a single call by ID from MongoDB.
 * Supports both MongoDB ObjectId and payload.interactionId lookup.
 */
export async function handleGetCallById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const call = await getCallById(id);

    if (!call) {
      res.status(404).json({
        success: false,
        error: {
          code: 'CALL_NOT_FOUND',
          message: `Call with ID '${id}' was not found`,
        },
      });
      return;
    }

    // Transform data to match expected frontend format
    const data = {
      _id: call._id.toString(),
      ...call.payload,
      receivedAt: call.receivedAt.toISOString(),
    };

    res.status(200).json({
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[API] Error fetching call:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to retrieve call',
      },
    });
  }
}
