import { memo } from 'react';
import { Button, Spinner } from '@librechat/client';
import type { TRailEvalResult, TRailDimension } from 'librechat-data-provider';
import { RAIL_DIMENSIONS } from 'librechat-data-provider';
import { useScoreMessageMutation } from '~/data-provider';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';
import DimensionScore from './DimensionScore';

function overallScoreColor(score: number): string {
  if (score >= 8) {
    return 'text-green-500';
  }
  if (score >= 5) {
    return 'text-yellow-400';
  }
  return 'text-red-500';
}

type EvaluationPanelContentProps = {
  messageId: string;
  conversationId: string;
  railScores?: TRailEvalResult;
};

const EvaluationPanelContent = memo(function EvaluationPanelContent({
  messageId,
  conversationId,
  railScores,
}: EvaluationPanelContentProps) {
  const localize = useLocalize();
  const { mutate: scoreMessage, isLoading } = useScoreMessageMutation();

  const handleScore = () => {
    scoreMessage({ conversationId, messageId });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-surface-primary">
      <div className="flex items-center justify-between border-b border-border-medium px-4 py-3">
        <h2 className="text-sm font-semibold text-text-primary">
          {localize('com_ui_evaluation_title')}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleScore}
          disabled={isLoading}
          className="h-7 text-xs"
        >
          {isLoading
            ? localize('com_ui_evaluation_scoring')
            : localize('com_ui_evaluation_rescore')}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {isLoading && railScores == null ? (
          <div className="flex h-32 items-center justify-center">
            <Spinner className="h-6 w-6 text-text-secondary" />
          </div>
        ) : railScores != null ? (
          <>
            <div className="mb-4 flex flex-col items-center py-3">
              <span className="text-xs font-medium uppercase tracking-wide text-text-secondary">
                {localize('com_ui_evaluation_overall')}
              </span>
              <span
                className={cn(
                  'mt-1 text-5xl font-bold tabular-nums',
                  overallScoreColor(railScores.overallScore),
                )}
              >
                {railScores.overallScore.toFixed(1)}
              </span>
              <span className="text-xs text-text-secondary">/&nbsp;10</span>
            </div>

            <div className="flex flex-col gap-2">
              {RAIL_DIMENSIONS.map((dim) => (
                <DimensionScore
                  key={dim}
                  dimension={dim as TRailDimension}
                  data={railScores.dimensions[dim as TRailDimension]}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex h-32 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm text-text-secondary">{localize('com_ui_evaluation_prompt')}</p>
            <Button variant="outline" size="sm" onClick={handleScore} disabled={isLoading}>
              {localize('com_ui_evaluation_score')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
});

EvaluationPanelContent.displayName = 'EvaluationPanelContent';

export default EvaluationPanelContent;
