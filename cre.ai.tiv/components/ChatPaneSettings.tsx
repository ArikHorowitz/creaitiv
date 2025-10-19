import React, { useState, useEffect } from 'react';
import type { ChatState } from '../types';
import { AVAILABLE_MODELS } from '../config';

interface ChatPaneSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newConfig: Pick<ChatState, 'model' | 'systemInstruction'>) => void;
  currentConfig: Pick<ChatState, 'model' | 'systemInstruction'>;
}

const ChatPaneSettings: React.FC<ChatPaneSettingsProps> = ({
  isOpen,
  onClose,
  onSave,
  currentConfig,
}) => {
  const [model, setModel] = useState(currentConfig.model);
  const [systemInstruction, setSystemInstruction] = useState(currentConfig.systemInstruction);

  useEffect(() => {
    setModel(currentConfig.model);
    setSystemInstruction(currentConfig.systemInstruction);
  }, [currentConfig, isOpen]);
  
  const handleSave = () => {
    onSave({ model, systemInstruction });
  };
  
  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="absolute inset-0 bg-black/60 z-30 flex items-center justify-center"
      onClick={onClose}
    >
      <div 
        className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-md m-4 border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-xl font-bold text-white">Pane Settings</h3>
          <p className="text-sm text-slate-400 mt-1">Configure the behavior of this AI assistant.</p>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label htmlFor="model-select" className="block text-sm font-medium text-slate-300 mb-2">
              Model
            </label>
            <select
              id="model-select"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full bg-slate-700 text-white rounded-md py-2 px-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {AVAILABLE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
             <p className="text-xs text-slate-500 mt-1.5">Flash is ideal for quick brainstorming, while Pro excels at complex reasoning.</p>
          </div>
          <div>
            <label htmlFor="system-instruction" className="block text-sm font-medium text-slate-300 mb-2">
              System Instruction (Persona)
            </label>
            <textarea
              id="system-instruction"
              rows={6}
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              placeholder="e.g., You are a senior software engineer..."
              className="w-full bg-slate-700 text-white placeholder-slate-500 rounded-md p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
            />
            <p className="text-xs text-slate-500 mt-1.5">Define the AI's role, personality, and instructions. This will restart the chat.</p>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700 flex justify-end items-center gap-3 rounded-b-lg">
           <p className="text-xs text-slate-500 mr-auto">Changes will restart the chat in this pane.</p>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-300 bg-slate-600/50 rounded-md hover:bg-slate-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors"
          >
            Save and Restart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPaneSettings;
