import { Request, Response } from 'express';
import { storeCallPayload } from '../services/calls.service.js';

/**
 * POST /crm/api/webhook/call
 *
 * Handles incoming webhook requests for call data.
 * Accepts any JSON payload without strict schema validation.
 * Stores the raw payload in MongoDB for later retrieval.
 */
export async function handleCallWebhook(req: Request, res: Response): Promise<void> {
  try {
    const payload = req.body;

    // Log receipt (minimal logging for production)
    const interactionId = payload?.interactionId || payload?.callId || 'unknown';
    console.log(`[Webhook] Received call: ${interactionId}`);

    await storeCallPayload(payload);

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('[Webhook] Error processing request:', error);
    // Always return 200 OK as per requirements
    res.status(200).json({ status: 'ok' });
  }
}
