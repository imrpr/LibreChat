import axios from 'axios';
import { dataService as _dataService } from 'librechat-data-provider';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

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
  scoredAt: '2026-05-21T10:00:00.000Z',
};

describe('dataService.scoreMessage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('POSTs to the correct URL and returns the response', async () => {
    const mockResponse = {
      messageId: 'msg-1',
      conversationId: 'convo-1',
      railScores: mockScores,
    };

    mockedAxios.post.mockResolvedValueOnce({ data: mockResponse } as never);

    const result = await (_dataService as any).scoreMessage('convo-1', 'msg-1');

    expect(mockedAxios.post).toHaveBeenCalledWith(
      '/api/messages/convo-1/msg-1/score',
      undefined,
      expect.any(Object),
    );
    expect(result).toEqual(mockResponse);
  });

  it('returns response with undefined railScores when RAIL key is not configured', async () => {
    const mockResponse = {
      messageId: 'msg-2',
      conversationId: 'convo-1',
    };

    mockedAxios.post.mockResolvedValueOnce({ data: mockResponse } as never);

    const result = await (_dataService as any).scoreMessage('convo-1', 'msg-2');

    expect(result.railScores).toBeUndefined();
  });

  it('propagates errors from the server', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('Network error'));

    await expect((_dataService as any).scoreMessage('convo-1', 'msg-1')).rejects.toThrow(
      'Network error',
    );
  });
});
