import React, { useContext, useState, useRef, useCallback, MouseEvent } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType } from '../types';
import PublishView from './PublishView';
import Sidebar from './Sidebar';
import ChatView from './ChatView';
import CanvasPane from './Workspace';
import ActivityBar from './ActivityBar';
import StatusBar from './StatusBar';
import CognitiveSwitcher from './CognitiveSwitcher';

export type Panel = 'projects' | 'personas' | 'tasks';

const MainLayout: React.FC = () => {
  const context = useContext(AppContext);
  const [activePanel, setActivePanel] = useState<Panel>('projects');
  const [isPanelVisible, setIsPanelVisible] = useState(true);
  
  // --- State for resizable panes ---
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [mainDividerPosition, setMainDividerPosition] = useState(50);
  const dragTarget = useRef<'sidebar' | 'main' | null>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const activityBarWidth = 48; // w-12 -> 3rem -> 48px

  if (!context) {
    return <div className="flex items-center justify-center h-full">Loading application...</div>;
  }

  const { isPublishView, activeConversation, aggregatedCanvasContent, setIsPublishView, cognitiveMode } = context;
  
  const handlePanelToggle = (panel: Panel) => {
    if (activePanel === panel && isPanelVisible) {
      setIsPanelVisible(false);
    } else {
      setActivePanel(panel);
      setIsPanelVisible(true);
    }
  };

  // --- Unified Resizable Panes Logic ---
  const handleMouseMove = useCallback((e: globalThis.MouseEvent) => {
    if (!dragTarget.current) return;

    if (dragTarget.current === 'sidebar') {
        const newWidth = e.clientX - activityBarWidth;
        // Clamp the width to prevent the sidebar from becoming too small or large
        const clampedWidth = Math.max(220, Math.min(500, newWidth));
        setSidebarWidth(clampedWidth);
    } else if (dragTarget.current === 'main' && mainContentRef.current) {
        const mainContentRect = mainContentRef.current.getBoundingClientRect();
        const totalWidth = mainContentRect.width;
        const newPosition = ((e.clientX - mainContentRect.left) / totalWidth) * 100;
        const clampedPosition = Math.max(20, Math.min(80, newPosition));
        setMainDividerPosition(clampedPosition);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    dragTarget.current = null;
    document.body.style.cursor = '';
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>, target: 'sidebar' | 'main') => {
    e.preventDefault();
    dragTarget.current = target;
    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  if (isPublishView && activeConversation) {
    return (
      <PublishView
        content={aggregatedCanvasContent}
        projectName={activeConversation.title}
        onBackToEditor={() => setIsPublishView(false)}
      />
    );
  }

  const chatPaneClasses = cognitiveMode === 'GENERATE' ? 'cognitive-pane-active' : 'cognitive-pane-dimmed';
  const canvasPaneClasses = cognitiveMode === 'SYNTHESIZE' ? 'cognitive-pane-active' : 'cognitive-pane-dimmed';

  return (
    <div className="flex flex-col h-full font-sans overflow-hidden bg-transparent">
      <div className="flex flex-1 min-h-0">
        
        <ActivityBar 
            activePanel={activePanel} 
            onPanelToggle={handlePanelToggle}
            isPanelVisible={isPanelVisible}
        />
        
        <div 
          style={{ width: isPanelVisible ? `${sidebarWidth}px` : '0px' }}
          className="transition-[width] duration-300 flex-shrink-0"
        >
            <div className="h-full overflow-hidden" style={{ width: `${sidebarWidth}px` }}>
                <Sidebar activePanel={activePanel} />
            </div>
        </div>
        
        {isPanelVisible && (
          <div 
            onMouseDown={(e) => handleMouseDown(e, 'sidebar')}
            className="w-1 cursor-col-resize flex-shrink-0 bg-transparent hover:bg-indigo-500/50 transition-colors duration-200"
            title="Resize Panel"
          />
        )}

        <main className="flex flex-col flex-1 min-w-0">
            <header className="h-12 flex-shrink-0 flex items-center justify-center border-b border-white/5 bg-slate-900/30">
                <CognitiveSwitcher />
            </header>
            <div className="flex flex-1 min-h-0" ref={mainContentRef}>
                <div 
                    style={{ width: `${mainDividerPosition}%` }}
                    className={`min-w-[300px] flex flex-col ${chatPaneClasses}`}
                >
                    <ChatView />
                </div>

                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'main')}
                    className="w-1 cursor-col-resize flex-shrink-0 bg-transparent hover:bg-indigo-500/50 transition-colors duration-200 z-10"
                    title="Resize Panes"
                />
                
                <div 
                    style={{ width: `${100 - mainDividerPosition}%` }}
                    className={`min-w-[300px] flex flex-col ${canvasPaneClasses}`}
                >
                    <CanvasPane />
                </div>
            </div>
        </main>
      </div>
      <StatusBar />
    </div>
  );
};

export default MainLayout;