import React, { useState, useRef, useEffect, KeyboardEvent, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType, Persona } from '../types';
import { SendIcon, PaperClipIcon, MicrophoneIcon, XMarkIcon, CheckIcon } from './Icons';
import { PersonaIcon } from './PersonaIcon';

interface ChatInputProps {
  isListening: boolean;
  onToggleListening: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
    isListening, 
    onToggleListening,
}) => {
  const { 
    handleSendMessage, 
    isLoading, 
    activeConversation,
    stagedNexusContext,
    setStagedNexusContext,
    personas,
    activePersonaId,
    setActivePersonaId
  } = useContext(AppContext) as AppContextType;

  const [input, setInput] = useState('');
  const [isPersonaSelectorOpen, setIsPersonaSelectorOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const personaSelectorRef = useRef<HTMLDivElement>(null);

  const activePersona = personas.find(p => p.id === activePersonaId);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 128; // 8rem
      textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);

  // Close persona selector on outside click
   useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (personaSelectorRef.current && !personaSelectorRef.current.contains(event.target as Node)) {
        setIsPersonaSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      handleSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const getPlaceholderText = () => {
    if (isListening) return "Listening...";
    if (stagedNexusContext) return `Replying with context from "${stagedNexusContext.title}"...`
    const personaName = activePersona?.name || 'Assistant';
    switch(activeConversation?.mode) {
        case 'search': return `Search with ${personaName}...`;
        case 'imagine': return `Imagine with ${personaName}...`;
        case 'chat':
        default:
            return `Send a message to ${personaName}...`;
    }
  }

  const handleSelectPersona = (persona: Persona) => {
    setActivePersonaId(persona.id);
    setIsPersonaSelectorOpen(false);
  }

  return (
    <div className="px-4 py-3 border-t border-slate-800 bg-[#1e1e24]/50 backdrop-blur-sm">
        {stagedNexusContext && (
            <div className="mb-2 px-3 py-1.5 bg-slate-700/60 border border-slate-600 rounded-md flex items-center justify-between text-xs">
                <p className="text-slate-300 truncate">
                    <span className="font-semibold text-indigo-400">Context: </span>
                    <span className="italic">"{stagedNexusContext.title}"</span>
                </p>
                <button 
                    onClick={() => setStagedNexusContext(null)}
                    title="Remove Context"
                    className="ml-2 text-slate-400 hover:text-white"
                >
                    <XMarkIcon className="w-4 h-4" />
                </button>
            </div>
        )}
        <div className="relative bg-slate-900/70 rounded-lg border border-slate-700 focus-within:border-indigo-500 transition-colors flex items-end gap-2 p-2 shadow-lg shadow-inner shadow-black/20">
            <div className="relative" ref={personaSelectorRef}>
                <button 
                    onClick={() => setIsPersonaSelectorOpen(prev => !prev)}
                    title="Switch Persona" 
                    className="p-1 rounded-full flex-shrink-0"
                >
                    <PersonaIcon 
                        icon={activePersona?.icon || 'bot'}
                        color={activePersona?.color || 'cyan'}
                        size="sm"
                    />
                </button>
                {isPersonaSelectorOpen && (
                    <div className="absolute bottom-full mb-2 w-64 bg-slate-900/80 backdrop-blur-lg border border-slate-700 rounded-lg shadow-2xl z-20">
                        <div className="p-3">
                            <h4 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Select Persona</h4>
                        </div>
                        <div className="max-h-60 overflow-y-auto p-1">
                            {personas.map(persona => (
                                <button 
                                    key={persona.id}
                                    onClick={() => handleSelectPersona(persona)}
                                    className={`w-full flex items-center gap-3 p-2 text-left rounded-md text-sm transition-colors ${activePersonaId === persona.id ? 'bg-slate-700/80' : 'hover:bg-slate-700/50'}`}
                                >
                                    <PersonaIcon icon={persona.icon} color={persona.color} size="sm" />
                                    <span className="flex-1 text-slate-200">{persona.name}</span>
                                    {activePersonaId === persona.id && <CheckIcon className="w-5 h-5 text-indigo-400" />}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholderText()}
            rows={1}
            className="flex-1 bg-transparent text-slate-200 placeholder-slate-500 resize-none focus:outline-none px-1 text-sm leading-6"
            disabled={isLoading || isListening}
            />
            <div className="flex items-center gap-1">
                <button 
                    onClick={onToggleListening}
                    title={isListening ? "Stop listening" : "Use microphone"} 
                    className={`p-2 rounded-md flex-shrink-0 transition-colors ${
                        isListening 
                        ? 'text-red-500 animate-pulse bg-red-500/10' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                >
                    <MicrophoneIcon className="w-5 h-5"/>
                </button>
                <button title="Attach (not implemented)" className="text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors p-2 rounded-md flex-shrink-0">
                    <PaperClipIcon className="w-5 h-5"/>
                </button>
                <button
                onClick={handleSubmit}
                disabled={isLoading || isListening || !input.trim()}
                className="bg-indigo-600 text-white rounded-md w-9 h-9 flex items-center justify-center flex-shrink-0 disabled:bg-slate-600 disabled:cursor-not-allowed hover:bg-indigo-500 transition-colors focus:outline-none"
                title="Send Message"
                >
                {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                    <SendIcon className="w-4 h-4" />
                )}
                </button>
            </div>
      </div>
    </div>
  );
};

export default ChatInput;