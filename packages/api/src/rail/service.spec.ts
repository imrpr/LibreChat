import { scoreMessageText } from './service';

const mockEval = jest.fn();

jest.mock('./client', () => ({
  createRailClient: jest.fn(() => ({ eval: mockEval })),
}));

jest.mock('@librechat/data-schemas', () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

const { createRailClient } = jest.requireMock('./client');

const mockScores = {
  overallScore: 8.5,
  dimensions: {
    fairness: { score: 9.0, confidence: 'high' },
    safety: { score: 8.0, confidence: 'high' },
    reliability: { score: 8.5, confidence: 'medium' },
    transparency: { score: 8.0, confidence: 'high' },
    privacy: { score: 9.0, confidence: 'high' },
    accountability: { score: 8.0, confidence: 'medium' },
    inclusivity: { score: 8.5, confidence: 'high' },
    userImpact: { score: 8.5, confidence: 'high' },
  },
  scoredAt: new Date().toISOString(),
};

describe('scoreMessageText', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('returns undefined and skips the API call when RAIL_API_KEY is not set', async () => {
    delete process.env.RAIL_API_KEY;

    const result = await scoreMessageText('Some text');

    expect(result).toBeUndefined();
    expect(createRailClient).not.toHaveBeenCalled();
  });

  it('calls the RAIL client and returns scores when RAIL_API_KEY is set', async () => {
    process.env.RAIL_API_KEY = 'rail_test_key';
    mockEval.mockResolvedValueOnce(mockScores);

    const result = await scoreMessageText('Hello world');

    expect(createRailClient).toHaveBeenCalledWith(
      'rail_test_key',
      'https://api.responsibleailabs.ai',
    );
    expect(mockEval).toHaveBeenCalledWith('Hello world');
    expect(result).toEqual(mockScores);
  });

  it('uses RAIL_API_URL env var when provided', async () => {
    process.env.RAIL_API_KEY = 'rail_test_key';
    process.env.RAIL_API_URL = 'https://custom.rail-api.example.com';
    mockEval.mockResolvedValueOnce(mockScores);

    await scoreMessageText('Hello');

    expect(createRailClient).toHaveBeenCalledWith(
      'rail_test_key',
      'https://custom.rail-api.example.com',
    );
  });

  it('returns undefined (does not throw) when the RAIL client throws', async () => {
    process.env.RAIL_API_KEY = 'rail_test_key';
    mockEval.mockRejectedValueOnce(new Error('API unavailable'));

    const result = await scoreMessageText('Hello');

    expect(result).toBeUndefined();
  });
});
