import { createRailClient } from './client';

const BASE_URL = 'https://api.responsibleailabs.ai';
const API_KEY = 'rail_test_key';

const mockApiResponse = {
  overall_score: 8.5,
  dimensions: {
    fairness: { score: 9.0, confidence: 'high' },
    safety: { score: 8.0, confidence: 'high' },
    reliability: { score: 8.5, confidence: 'medium' },
    transparency: { score: 8.0, confidence: 'high' },
    privacy: { score: 9.0, confidence: 'high' },
    accountability: { score: 8.0, confidence: 'medium' },
    inclusivity: { score: 8.5, confidence: 'high' },
    user_impact: { score: 8.5, confidence: 'high' },
  },
};

global.fetch = jest.fn();

describe('createRailClient', () => {
  let client: ReturnType<typeof createRailClient>;

  beforeEach(() => {
    jest.clearAllMocks();
    client = createRailClient(API_KEY, BASE_URL);
  });

  describe('eval()', () => {
    it('calls the correct endpoint with bearer auth', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      await client.eval('Test message');

      expect(global.fetch).toHaveBeenCalledWith(
        `${BASE_URL}/railscore/v1/eval`,
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: `Bearer ${API_KEY}`,
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ text: 'Test message' }),
        }),
      );
    });

    it('maps snake_case API response to camelCase TRailEvalResult', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      const result = await client.eval('Test message');

      expect(result.overallScore).toBe(8.5);
      expect(result.dimensions.userImpact.score).toBe(8.5);
      expect(result.dimensions.safety.confidence).toBe('high');
      expect(result.dimensions.fairness.score).toBe(9.0);
      expect(result.scoredAt).toBeDefined();
    });

    it('includes all 8 dimensions in the result', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      const result = await client.eval('Test message');

      const dims = Object.keys(result.dimensions);
      expect(dims).toHaveLength(8);
      expect(dims).toContain('fairness');
      expect(dims).toContain('safety');
      expect(dims).toContain('reliability');
      expect(dims).toContain('transparency');
      expect(dims).toContain('privacy');
      expect(dims).toContain('accountability');
      expect(dims).toContain('inclusivity');
      expect(dims).toContain('userImpact');
    });

    it('throws when the API returns a non-ok status', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      });

      await expect(client.eval('Test message')).rejects.toThrow('RAIL API error 401');
    });

    it('throws when fetch itself rejects (network error)', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(client.eval('Test message')).rejects.toThrow('Network error');
    });

    it('passes empty text to the API body', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      });

      await client.eval('');

      const call = (global.fetch as jest.Mock).mock.calls[0];
      const body = JSON.parse(call[1].body);
      expect(body.text).toBe('');
    });
  });
});
