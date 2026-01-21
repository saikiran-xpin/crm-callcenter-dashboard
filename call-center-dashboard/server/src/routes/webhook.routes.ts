import { Router } from 'express';
import { handleCallWebhook } from '../controllers/webhook.controller.js';

const router = Router();

/**
 * POST /api/webhook/call
 *
 * Receives call data from the AI Call Center system.
 * Accepts any JSON payload and stores it in MongoDB.
 *
 * No authentication required (network-level security assumed).
 * Shared secret can be added later via middleware if needed.
 */
router.post('/call', handleCallWebhook);

export default router;
