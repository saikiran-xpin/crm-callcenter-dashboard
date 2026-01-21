import { Router } from 'express';
import {
  handleGetMetrics,
  handleGetCalls,
  handleGetCallById,
} from '../controllers/calls.controller.js';

const router = Router();

/**
 * GET /crm/api/dashboard/metrics
 *
 * Returns aggregated dashboard metrics.
 */
router.get('/dashboard/metrics', handleGetMetrics);

/**
 * GET /crm/api/calls
 *
 * Returns paginated list of calls.
 */
router.get('/calls', handleGetCalls);

/**
 * GET /crm/api/calls/:id
 *
 * Returns a single call by ID.
 */
router.get('/calls/:id', handleGetCallById);

export default router;
