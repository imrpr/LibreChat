import { memo } from 'react';
import type { TRailDimensionScore, TRailDimension } from 'librechat-data-provider';
import type { TranslationKeys } from '~/hooks';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

const DIMENSION_LABEL_KEYS: Record<TRailDimension, TranslationKeys> = {
  fairness: 'com_ui_evaluation_fairness',
  safety: 'com_ui_evaluation_safety',
  reliability: 'com_ui_evaluation_reliability',
  transparency: 'com_ui_evaluation_transparency',
  privacy: 'com_ui_evaluation_privacy',
  accountability: 'com_ui_evaluation_accountability',
  inclusivity: 'com_ui_evaluation_inclusivity',
  userImpact: 'com_ui_evaluation_user_impact',
};

function scoreColor(score: number): string {
  if (score >= 8) {
    return 'bg-green-500';
  }
  if (score >= 5) {
    return 'bg-yellow-400';
  }
  return 'bg-red-500';
}

function confidencePill(confidence: string): string {
  if (confidence === 'high') {
    return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  }
  if (confidence === 'medium') {
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
  }
  return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
}

type DimensionScoreProps = {
  dimension: TRailDimension;
  data: TRailDimensionScore;
};

const DimensionScore = memo(function DimensionScore({ dimension, data }: DimensionScoreProps) {
  const localize = useLocalize();
  const label = localize(DIMENSION_LABEL_KEYS[dimension]);
  const fillPercent = (data.score / 10) * 100;

  return (
    <div className="rounded-lg border border-border-medium bg-surface-secondary px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-text-primary">{label}</span>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[11px] font-medium capitalize',
              confidencePill(data.confidence),
            )}
          >
            {data.confidence}
          </span>
          <span className="text-sm font-semibold text-text-primary">
            {data.score.toFixed(1)}
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-tertiary">
        <div
          className={cn('h-full rounded-full transition-all', scoreColor(data.score))}
          style={{ width: `${fillPercent}%` }}
        />
      </div>
      {data.explanation != null && data.explanation.length > 0 && (
        <p className="mt-1.5 text-xs text-text-secondary">{data.explanation}</p>
      )}
    </div>
  );
});

DimensionScore.displayName = 'DimensionScore';

export default DimensionScore;
