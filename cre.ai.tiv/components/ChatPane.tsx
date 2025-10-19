import React, { useRef, useEffect, useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType } from '../types';
import ChatMessage from './ChatMessage';
import { PersonaIcon } from './PersonaIcon';

const ChatPane: React.FC = () => {
  const { activeConversation, isLoading, error, handleAddToNexus, personas, activePersonaId } = useContext(AppContext) as AppContextType;
  const chatEndRef = useRef<HTMLDivElement>(null);

  const chatHistory = activeConversation?.chatHistory || [];
  const activePersona = useMemo(() => personas.find(p => p.id === activePersonaId), [personas, activePersonaId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  if (!activeConversation) return null;

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0 relative w-full">
      <main className="flex-1 overflow-y-auto px-4">
        <div className="max-w-4xl mx-auto">
          {chatHistory.map((msg, index) => (
            <ChatMessage 
                key={index} 
                message={msg} 
                onAddToNexus={handleAddToNexus}
            />
          ))}
          {isLoading && chatHistory.length > 0 && chatHistory[chatHistory.length - 1].role === 'user' && (
            <div className="flex items-start gap-3 my-5">
              <div className="relative w-7 h-7 flex-shrink-0">
                  <div className="absolute inset-0 rounded-full bg-slate-700 animate-ping opacity-75"></div>
                  {activePersona && <PersonaIcon icon={activePersona.icon} color={activePersona.color} size="sm" />}
              </div>
              <div className="max-w-xl px-4 py-2.5 rounded-lg bg-slate-800">
                <div className="flex items-center space-x-1.5">
                  <div className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce"></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={chatEndRef} />
        </div>
        
        {error && (
          <div className="max-w-4xl mx-auto mt-4 p-3 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-sm">
            <p><strong>Error:</strong> {error}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ChatPane;