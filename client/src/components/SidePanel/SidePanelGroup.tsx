import { useState, memo } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';
import { ResizablePanel, ResizablePanelGroup, useMediaQuery } from '@librechat/client';
import EvaluationPanel from './EvaluationPanel';
import ArtifactsPanel from './ArtifactsPanel';

const PANEL_IDS_SINGLE = ['messages-view'];
const PANEL_IDS_SPLIT = ['messages-view', 'artifacts-panel'];
const PANEL_IDS_EVAL = ['messages-view', 'evaluation-panel'];
const PANEL_IDS_BOTH = ['messages-view', 'artifacts-panel', 'evaluation-panel'];

interface SidePanelProps {
  artifacts?: React.ReactNode;
  evaluation?: React.ReactNode;
  children: React.ReactNode;
}

const SidePanelGroup = memo(({ artifacts, evaluation, children }: SidePanelProps) => {
  const [shouldRenderArtifacts, setShouldRenderArtifacts] = useState(artifacts != null);
  const [shouldRenderEvaluation, setShouldRenderEvaluation] = useState(evaluation != null);
  const isSmallScreen = useMediaQuery('(max-width: 767px)');

  const hasSidePanel = artifacts != null || evaluation != null;
  let panelIds = PANEL_IDS_SINGLE;
  if (artifacts != null && evaluation != null) {
    panelIds = PANEL_IDS_BOTH;
  } else if (artifacts != null) {
    panelIds = PANEL_IDS_SPLIT;
  } else if (evaluation != null) {
    panelIds = PANEL_IDS_EVAL;
  }

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: 'side-panel-layout',
    panelIds,
    storage: localStorage,
  });

  const minSizeMain = hasSidePanel ? '15' : '30';

  return (
    <>
      <ResizablePanelGroup
        orientation="horizontal"
        defaultLayout={defaultLayout}
        onLayoutChanged={onLayoutChanged}
        className="relative flex-1 bg-presentation"
      >
        <ResizablePanel defaultSize="50" minSize={minSizeMain} id="messages-view">
          {children}
        </ResizablePanel>

        {!isSmallScreen && (
          <>
            <ArtifactsPanel
              artifacts={artifacts}
              minSizeMain={minSizeMain}
              shouldRender={shouldRenderArtifacts}
              onRenderChange={setShouldRenderArtifacts}
            />
            <EvaluationPanel
              evaluation={evaluation}
              minSizeMain={minSizeMain}
              shouldRender={shouldRenderEvaluation}
              onRenderChange={setShouldRenderEvaluation}
            />
          </>
        )}
      </ResizablePanelGroup>
      {artifacts != null && isSmallScreen && (
        <div className="fixed inset-0 z-[100]">{artifacts}</div>
      )}
      {evaluation != null && isSmallScreen && (
        <div className="fixed inset-0 z-[100]">{evaluation}</div>
      )}
    </>
  );
});

SidePanelGroup.displayName = 'SidePanelGroup';

export default SidePanelGroup;
