import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType, Conversation } from '../types';
import { ChatBubbleIcon, SearchIcon, ImageIcon } from './Icons';

interface ModeSelectorProps {}

const MODES: { id: Conversation['mode']; name: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'chat', name: 'Dialogue', icon: ChatBubbleIcon },
  { id: 'search', name: 'Search', icon: SearchIcon },
  { id: 'imagine', name: 'Imagine', icon: ImageIcon },
];

const ModeSelector: React.FC<ModeSelectorProps> = () => {
  const { activeConversation, handleSetMode } = useContext(AppContext) as AppContextType;
  const currentMode = activeConversation?.mode || 'chat';

  return (
    <div className="flex items-center justify-center gap-1 p-0.5 bg-[#3c3c3c] rounded-md border border-slate-600">
      {MODES.map((mode) => {
        const isActive = currentMode === mode.id;
        return (
          <button
            key={mode.id}
            onClick={() => handleSetMode(mode.id)}
            title={mode.name}
            className={`flex items-center justify-center gap-2 px-2.5 py-1 text-xs font-semibold rounded-md transition-all duration-300 ${
              isActive
                ? 'bg-indigo-600/50 text-white'
                : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
            }`}
          >
            <mode.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{mode.name}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ModeSelector;