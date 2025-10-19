import React, { useContext } from 'react';
import type { Message } from '../types';
import { AppContext } from '../context/AppContext';
import type { AppContextType } from '../types';
import ChatPane from './ChatPane';
import ChatInput from './ChatInput';
import useLiveChat from '../hooks/useLiveChat';
import ModeSelector from './ModeSelector';
import LiveChatOverlay from './LiveChatOverlay';

const ChatView: React.FC = () => {
  const { 
    activeConversation,
    updateConversation
  } = useContext(AppContext) as AppContextType;
  
  const handleVoiceComplete = (userInput: string, modelOutput: string) => {
    if (!activeConversation) return;
    const newHistory: Message[] = [
      ...activeConversation.chatHistory,
      { role: 'user', parts: [{ text: userInput }] },
      { role: 'model', parts: [{ text: modelOutput }] }
    ];
    updateConversation(activeConversation.id, { chatHistory: newHistory });
  };
  
  const { 
    isListening, 
    stopListening, 
    startListening, 
    liveTranscript, 
    liveError 
  } = useLiveChat({
      systemInstruction: 'You are a helpful voice assistant.',
      onComplete: handleVoiceComplete,
  });

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!activeConversation) {
    return <div className="flex-1 flex items-center justify-center text-slate-500">Select or create a new project.</div>;
  }

  return (
    <div className="flex flex-col h-full flex-1 min-h-0 relative">
       <header className="p-2.5 flex-shrink-0 flex items-center justify-between border-b border-white/10 bg-slate-900/50 backdrop-blur-sm z-10">
          <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">Dialogue</h2>
          <ModeSelector />
        </header>
      <div className="flex-1 flex min-h-0">
        <ChatPane />
      </div>
      <footer className="flex-shrink-0 mt-auto z-10">
        <ChatInput 
            isListening={isListening}
            onToggleListening={handleToggleListening}
        />
      </footer>
      <LiveChatOverlay 
        isOpen={isListening}
        onClose={stopListening}
        transcript={liveTranscript}
        error={liveError}
      />
    </div>
  );
};

export default ChatView;