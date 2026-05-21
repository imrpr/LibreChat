import type { TRailEvalResult } from 'librechat-data-provider';

export interface RailApiDimensionScore {
  score: number;
  confidence: 'high' | 'medium' | 'low';
  explanation?: string;
}

export interface RailApiResponse {
  overall_score: number;
  dimensions: {
    fairness: RailApiDimensionScore;
    safety: RailApiDimensionScore;
    reliability: RailApiDimensionScore;
    transparency: RailApiDimensionScore;
    privacy: RailApiDimensionScore;
    accountability: RailApiDimensionScore;
    inclusivity: RailApiDimensionScore;
    user_impact: RailApiDimensionScore;
  };
}

export type { TRailEvalResult };
