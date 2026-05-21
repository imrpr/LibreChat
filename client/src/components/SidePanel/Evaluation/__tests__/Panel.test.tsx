import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import type { TRailEvalResult } from 'librechat-data-provider';
import EvaluationPanelContent from '../Panel';

const mockScoreMutate = jest.fn();
let mockIsLoading = false;

jest.mock('~/data-provider', () => ({
  useScoreMessageMutation: () => ({
    mutate: mockScoreMutate,
    isLoading: mockIsLoading,
  }),
}));

jest.mock('~/hooks', () => ({
  useLocalize: () => (key: string) => key,
}));

jest.mock('@librechat/client', () => ({
  Button: ({
    children,
    onClick,
    disabled,
    ...rest
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button onClick={onClick} disabled={disabled} {...rest}>
      {children}
    </button>
  ),
  Spinner: () => <div data-testid="spinner" />,
}));

jest.mock('../DimensionScore', () => ({
  __esModule: true,
  default: ({ dimension }: { dimension: string }) => (
    <div data-testid={`dimension-${dimension}`}>{dimension}</div>
  ),
}));

const mockRailScores: TRailEvalResult = {
  overallScore: 8.2,
  dimensions: {
    fairness: { score: 8.5, confidence: 'high' },
    safety: { score: 9.0, confidence: 'high' },
    reliability: { score: 7.5, confidence: 'medium' },
    transparency: { score: 8.0, confidence: 'high' },
    privacy: { score: 8.5, confidence: 'high' },
    accountability: { score: 8.0, confidence: 'medium' },
    inclusivity: { score: 8.5, confidence: 'high' },
    userImpact: { score: 8.0, confidence: 'high' },
  },
  scoredAt: '2026-05-21T10:00:00.000Z',
};

describe('EvaluationPanelContent', () => {
  const defaultProps = {
    messageId: 'msg-test-1',
    conversationId: 'convo-test-1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockIsLoading = false;
  });

  it('renders the panel title', () => {
    render(<EvaluationPanelContent {...defaultProps} />);
    expect(screen.getByText('com_ui_evaluation_title')).toBeInTheDocument();
  });

  it('shows the prompt and score button when no scores exist', () => {
    render(<EvaluationPanelContent {...defaultProps} />);
    expect(screen.getByText('com_ui_evaluation_prompt')).toBeInTheDocument();
    expect(screen.getByText('com_ui_evaluation_score')).toBeInTheDocument();
  });

  it('calls the score mutation when the score button is clicked', () => {
    render(<EvaluationPanelContent {...defaultProps} />);
    const btn = screen.getByText('com_ui_evaluation_score');
    fireEvent.click(btn);
    expect(mockScoreMutate).toHaveBeenCalledWith({
      messageId: 'msg-test-1',
      conversationId: 'convo-test-1',
    });
  });

  it('renders overall score and 8 dimension cards when scores exist', () => {
    render(<EvaluationPanelContent {...defaultProps} railScores={mockRailScores} />);

    expect(screen.getByText('8.2')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-fairness')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-safety')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-reliability')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-transparency')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-privacy')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-accountability')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-inclusivity')).toBeInTheDocument();
    expect(screen.getByTestId('dimension-userImpact')).toBeInTheDocument();
  });

  it('shows the rescore button when scores exist', () => {
    render(<EvaluationPanelContent {...defaultProps} railScores={mockRailScores} />);
    expect(screen.getByText('com_ui_evaluation_rescore')).toBeInTheDocument();
  });

  it('calls the mutation with rescore button when scores already exist', () => {
    render(<EvaluationPanelContent {...defaultProps} railScores={mockRailScores} />);
    const btn = screen.getByText('com_ui_evaluation_rescore');
    fireEvent.click(btn);
    expect(mockScoreMutate).toHaveBeenCalledWith({
      messageId: 'msg-test-1',
      conversationId: 'convo-test-1',
    });
  });

  it('shows a spinner when loading and no scores exist yet', () => {
    mockIsLoading = true;
    render(<EvaluationPanelContent {...defaultProps} />);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('shows scoring text in header button when loading', () => {
    mockIsLoading = true;
    render(<EvaluationPanelContent {...defaultProps} railScores={mockRailScores} />);
    expect(screen.getByText('com_ui_evaluation_scoring')).toBeInTheDocument();
  });

  it('disables the header button while loading', () => {
    mockIsLoading = true;
    render(<EvaluationPanelContent {...defaultProps} railScores={mockRailScores} />);
    const btn = screen.getByText('com_ui_evaluation_scoring').closest('button');
    expect(btn).toBeDisabled();
  });
});
