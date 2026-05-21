import { logger } from '@librechat/data-schemas';
import { createRailClient } from './client';
import type { TRailEvalResult } from './types';

const DEFAULT_BASE_URL = 'https://api.responsibleailabs.ai';

/**
 * Scores a message text using the RAIL evaluation API.
 * Returns undefined if RAIL_API_KEY is not configured, so callers can skip
 * gracefully without error when the feature is not enabled.
 */
export async function scoreMessageText(text: string): Promise<TRailEvalResult | undefined> {
  const apiKey = process.env.RAIL_API_KEY;
  if (!apiKey) {
    return undefined;
  }

  const baseUrl = process.env.RAIL_API_URL ?? DEFAULT_BASE_URL;
  const client = createRailClient(apiKey, baseUrl);

  try {
    return await client.eval(text);
  } catch (err) {
    logger.warn('[RAIL] Scoring failed:', err);
    return undefined;
  }
}
