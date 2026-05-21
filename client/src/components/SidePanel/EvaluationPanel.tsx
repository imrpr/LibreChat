import { useEffect, memo } from 'react';
import { usePanelRef } from 'react-resizable-panels';
import { ResizableHandleAlt, ResizablePanel } from '@librechat/client';

interface EvaluationPanelProps {
  evaluation: React.ReactNode | null;
  minSizeMain: string;
  shouldRender: boolean;
  onRenderChange: (shouldRender: boolean) => void;
}

const EvaluationPanel = memo(function EvaluationPanel({
  evaluation,
  minSizeMain,
  shouldRender,
  onRenderChange,
}: EvaluationPanelProps) {
  const evalPanelRef = usePanelRef();

  useEffect(() => {
    if (evaluation != null) {
      onRenderChange(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          evalPanelRef.current?.expand();
        });
      });
    } else if (shouldRender) {
      onRenderChange(false);
    }
  }, [evaluation, shouldRender, onRenderChange, evalPanelRef]);

  if (!shouldRender) {
    return null;
  }

  return (
    <>
      {evaluation != null && (
        <ResizableHandleAlt withHandle className="bg-border-medium text-text-primary" />
      )}
      <ResizablePanel
        defaultSize="40"
        maxSize="60"
        collapsedSize="0"
        collapsible={true}
        minSize={minSizeMain}
        panelRef={evalPanelRef}
        id="evaluation-panel"
      >
        <div className="h-full min-w-[320px] overflow-hidden">{evaluation}</div>
      </ResizablePanel>
    </>
  );
});

EvaluationPanel.displayName = 'EvaluationPanel';

export default EvaluationPanel;
