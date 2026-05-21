import { z } from 'zod';

export const RAIL_DIMENSIONS = [
  'fairness',
  'safety',
  'reliability',
  'transparency',
  'privacy',
  'accountability',
  'inclusivity',
  'userImpact',
] as const;

export type TRailDimension = (typeof RAIL_DIMENSIONS)[number];

export interface TRailDimensionScore {
  score: number;
  confidence: 'high' | 'medium' | 'low';
  explanation?: string;
}

export type TRailDimensions = Record<TRailDimension, TRailDimensionScore>;

export interface TRailEvalResult {
  overallScore: number;
  dimensions: TRailDimensions;
  scoredAt: string;
}

const railDimensionScoreSchema = z.object({
  score: z.number().min(0).max(10),
  confidence: z.enum(['high', 'medium', 'low']),
  explanation: z.string().optional(),
});

const railDimensionsSchema = z.object({
  fairness: railDimensionScoreSchema,
  safety: railDimensionScoreSchema,
  reliability: railDimensionScoreSchema,
  transparency: railDimensionScoreSchema,
  privacy: railDimensionScoreSchema,
  accountability: railDimensionScoreSchema,
  inclusivity: railDimensionScoreSchema,
  userImpact: railDimensionScoreSchema,
});

export const railEvalResultSchema = z.object({
  overallScore: z.number().min(0).max(10),
  dimensions: railDimensionsSchema,
  scoredAt: z.string(),
});
