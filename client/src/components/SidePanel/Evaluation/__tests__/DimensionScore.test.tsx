import React from 'react';
import { render, screen } from '@testing-library/react';
import type { TRailDimensionScore, TRailDimension } from 'librechat-data-provider';
import DimensionScore from '../DimensionScore';

jest.mock('~/hooks', () => ({
  useLocalize: () => (key: string) => key,
}));

function makeDimScore(overrides: Partial<TRailDimensionScore> = {}): TRailDimensionScore {
  return { score: 7.5, confidence: 'medium', ...overrides };
}

describe('DimensionScore', () => {
  it('renders the dimension label key', () => {
    render(
      <DimensionScore
        dimension={'safety' as TRailDimension}
        data={makeDimScore({ score: 8.0 })}
      />,
    );
    expect(screen.getByText('com_ui_evaluation_safety')).toBeInTheDocument();
  });

  it('renders the score value formatted to one decimal place', () => {
    render(
      <DimensionScore
        dimension={'fairness' as TRailDimension}
        data={makeDimScore({ score: 9.0 })}
      />,
    );
    expect(screen.getByText('9.0')).toBeInTheDocument();
  });

  it('renders the confidence badge', () => {
    render(
      <DimensionScore
        dimension={'reliability' as TRailDimension}
        data={makeDimScore({ confidence: 'high' })}
      />,
    );
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  it('renders explanation text when provided', () => {
    render(
      <DimensionScore
        dimension={'privacy' as TRailDimension}
        data={makeDimScore({ explanation: 'Handles PII carefully.' })}
      />,
    );
    expect(screen.getByText('Handles PII carefully.')).toBeInTheDocument();
  });

  it('does not render explanation section when explanation is absent', () => {
    const { queryByText } = render(
      <DimensionScore
        dimension={'transparency' as TRailDimension}
        data={makeDimScore({ explanation: undefined })}
      />,
    );
    expect(queryByText(/explanation/i)).not.toBeInTheDocument();
  });

  it('applies green color class for high scores (≥8)', () => {
    const { container } = render(
      <DimensionScore
        dimension={'accountability' as TRailDimension}
        data={makeDimScore({ score: 8.5 })}
      />,
    );
    const bar = container.querySelector('.bg-green-500');
    expect(bar).toBeInTheDocument();
  });

  it('applies yellow color class for medium scores (5–7.9)', () => {
    const { container } = render(
      <DimensionScore
        dimension={'inclusivity' as TRailDimension}
        data={makeDimScore({ score: 6.0 })}
      />,
    );
    const bar = container.querySelector('.bg-yellow-400');
    expect(bar).toBeInTheDocument();
  });

  it('applies red color class for low scores (<5)', () => {
    const { container } = render(
      <DimensionScore
        dimension={'userImpact' as TRailDimension}
        data={makeDimScore({ score: 3.0 })}
      />,
    );
    const bar = container.querySelector('.bg-red-500');
    expect(bar).toBeInTheDocument();
  });
});
