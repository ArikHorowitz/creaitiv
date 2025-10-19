import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType, CognitiveMode } from '../types';
import { ChatBubbleIcon, GridIcon } from './Icons';

const CognitiveSwitcher: React.FC = () => {
  const { cognitiveMode, setCognitiveMode } = useContext(AppContext) as AppContextType;

  const modes: { id: CognitiveMode; label: string; icon: React.FC<{className?: string}> }[] = [
    { id: 'GENERATE', label: 'Generate', icon: ChatBubbleIcon },
    { id: 'SYNTHESIZE', label: 'Synthesize', icon: GridIcon },
  ];

  return (
    <div className="flex items-center p-1 bg-slate-900/70 rounded-lg border border-slate-700/50 shadow-md">
      {modes.map((mode) => {
        const isActive = cognitiveMode === mode.id;
        return (
          <button
            key={mode.id}
            onClick={() => setCognitiveMode(mode.id)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-semibold transition-colors duration-200 ${
              isActive
                ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <mode.icon className="w-5 h-5" />
            <span>{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CognitiveSwitcher;
