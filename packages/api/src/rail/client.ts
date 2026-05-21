import type { RailApiResponse, TRailEvalResult } from './types';

function mapApiResponse(apiResponse: RailApiResponse): TRailEvalResult {
  const { dimensions } = apiResponse;
  return {
    overallScore: apiResponse.overall_score,
    dimensions: {
      fairness: dimensions.fairness,
      safety: dimensions.safety,
      reliability: dimensions.reliability,
      transparency: dimensions.transparency,
      privacy: dimensions.privacy,
      accountability: dimensions.accountability,
      inclusivity: dimensions.inclusivity,
      userImpact: dimensions.user_impact,
    },
    scoredAt: new Date().toISOString(),
  };
}

export function createRailClient(apiKey: string, baseUrl: string) {
  return {
    async eval(text: string): Promise<TRailEvalResult> {
      const res = await fetch(`${baseUrl}/railscore/v1/eval`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        throw new Error(`RAIL API error ${res.status}: ${res.statusText}`);
      }

      const data = (await res.json()) as RailApiResponse;
      return mapApiResponse(data);
    },
  };
}
