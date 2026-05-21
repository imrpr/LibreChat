const express = require('express');
const request = require('supertest');

const mockScoreMessageText = jest.fn();
const mockGetMessage = jest.fn();
const mockUpdateMessage = jest.fn();

jest.mock('@librechat/api', () => ({
  unescapeLaTeX: jest.fn((x) => x),
  countTokens: jest.fn().mockResolvedValue(10),
  scoreMessageText: (...args) => mockScoreMessageText(...args),
}));

jest.mock('@librechat/data-schemas', () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('librechat-data-provider', () => ({
  ...jest.requireActual('librechat-data-provider'),
}));

jest.mock('~/models', () => ({
  getMessage: (...args) => mockGetMessage(...args),
  updateMessage: (...args) => mockUpdateMessage(...args),
  saveConvo: jest.fn(),
  saveMessage: jest.fn(),
  getMessages: jest.fn(),
  deleteMessages: jest.fn(),
  getConvosQueried: jest.fn(),
  searchMessages: jest.fn(),
  getMessagesByCursor: jest.fn(),
}));

jest.mock('~/server/services/Artifacts/update', () => ({
  findAllArtifacts: jest.fn(),
  replaceArtifactContent: jest.fn(),
}));

jest.mock('~/server/middleware', () => ({
  requireJwtAuth: (req, res, next) => next(),
  validateMessageReq: (req, res, next) => next(),
}));

const authenticatedUserId = 'user-test-123';
const CONVERSATION_ID = 'convo-test-456';
const MESSAGE_ID = 'msg-test-789';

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

const mockMessage = {
  messageId: MESSAGE_ID,
  conversationId: CONVERSATION_ID,
  user: authenticatedUserId,
  text: 'This is the AI response text.',
  isCreatedByUser: false,
};

let app;

describe('POST /:conversationId/:messageId/score – route handler', () => {
  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use((req, res, next) => {
      req.user = { id: authenticatedUserId };
      next();
    });
    const messagesRouter = require('~/server/routes/messages');
    app.use('/', messagesRouter);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 200 with railScores when message exists and RAIL API responds', async () => {
    mockGetMessage.mockResolvedValueOnce(mockMessage);
    mockScoreMessageText.mockResolvedValueOnce(mockScores);
    mockUpdateMessage.mockResolvedValueOnce({ ...mockMessage, railScores: mockScores });

    const res = await request(app).post(`/${CONVERSATION_ID}/${MESSAGE_ID}/score`);

    expect(res.status).toBe(200);
    expect(res.body.messageId).toBe(MESSAGE_ID);
    expect(res.body.conversationId).toBe(CONVERSATION_ID);
    expect(res.body.railScores).toEqual(mockScores);
  });

  it('calls getMessage with the authenticated user id', async () => {
    mockGetMessage.mockResolvedValueOnce(mockMessage);
    mockScoreMessageText.mockResolvedValueOnce(mockScores);
    mockUpdateMessage.mockResolvedValueOnce({ ...mockMessage, railScores: mockScores });

    await request(app).post(`/${CONVERSATION_ID}/${MESSAGE_ID}/score`);

    expect(mockGetMessage).toHaveBeenCalledWith(
      expect.objectContaining({ user: authenticatedUserId, messageId: MESSAGE_ID }),
    );
  });

  it('calls updateMessage with railScores when scoring succeeds', async () => {
    mockGetMessage.mockResolvedValueOnce(mockMessage);
    mockScoreMessageText.mockResolvedValueOnce(mockScores);
    mockUpdateMessage.mockResolvedValueOnce({ ...mockMessage, railScores: mockScores });

    await request(app).post(`/${CONVERSATION_ID}/${MESSAGE_ID}/score`);

    expect(mockUpdateMessage).toHaveBeenCalledWith(
      authenticatedUserId,
      expect.objectContaining({ messageId: MESSAGE_ID, railScores: mockScores }),
      expect.objectContaining({ context: 'rail-score' }),
    );
  });

  it('returns 404 when the message does not exist', async () => {
    mockGetMessage.mockResolvedValueOnce(null);

    const res = await request(app).post(`/${CONVERSATION_ID}/nonexistent-msg/score`);

    expect(res.status).toBe(404);
    expect(mockScoreMessageText).not.toHaveBeenCalled();
    expect(mockUpdateMessage).not.toHaveBeenCalled();
  });

  it('returns 200 with null railScores when RAIL_API_KEY is not configured', async () => {
    mockGetMessage.mockResolvedValueOnce(mockMessage);
    mockScoreMessageText.mockResolvedValueOnce(undefined);

    const res = await request(app).post(`/${CONVERSATION_ID}/${MESSAGE_ID}/score`);

    expect(res.status).toBe(200);
    expect(res.body.railScores).toBeUndefined();
    expect(mockUpdateMessage).not.toHaveBeenCalled();
  });

  it('returns 500 when an unexpected error occurs', async () => {
    mockGetMessage.mockRejectedValueOnce(new Error('DB connection failed'));

    const res = await request(app).post(`/${CONVERSATION_ID}/${MESSAGE_ID}/score`);

    expect(res.status).toBe(500);
    expect(res.body.error).toBeDefined();
  });

  it('passes the message text to scoreMessageText', async () => {
    const messageWithText = { ...mockMessage, text: 'Specific response content' };
    mockGetMessage.mockResolvedValueOnce(messageWithText);
    mockScoreMessageText.mockResolvedValueOnce(mockScores);
    mockUpdateMessage.mockResolvedValueOnce({ ...messageWithText, railScores: mockScores });

    await request(app).post(`/${CONVERSATION_ID}/${MESSAGE_ID}/score`);

    expect(mockScoreMessageText).toHaveBeenCalledWith('Specific response content');
  });
});
