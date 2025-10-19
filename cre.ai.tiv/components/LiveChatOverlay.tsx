import React from 'react';
import { StopIcon, UserIcon, BotIcon } from './Icons';

interface LiveChatOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  transcript: { user: string; model: string };
  error: string | null;
}

const LiveChatOverlay: React.FC<LiveChatOverlayProps> = ({ isOpen, onClose, transcript, error }) => {
  if (!isOpen) return null;

  return (
    <div 
        className="absolute inset-0 bg-slate-900/80 backdrop-blur-lg z-50 flex flex-col items-center justify-center p-8 transition-opacity duration-300"
        onClick={onClose}
    >
        <div 
            className="w-full h-full flex flex-col items-center justify-center"
            onClick={e => e.stopPropagation()}
        >
            <div className="w-full max-w-6xl grid grid-cols-3 items-center justify-items-center gap-8 flex-1">
                {/* Model's Transcript */}
                <div className="w-full h-full flex flex-col justify-end items-start text-left">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 flex-shrink-0 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                           <BotIcon className="w-5 h-5 text-cyan-400" />
                        </div>
                        <h3 className="font-bold text-slate-400">Assistant</h3>
                    </div>
                    <p className="text-slate-200 text-lg leading-relaxed transition-all min-h-[3em]">
                        {transcript.model}
                    </p>
                </div>

                {/* Central Visualizer */}
                <div className="flex flex-col items-center justify-center gap-6">
                    <div className="relative w-40 h-40">
                        <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-pulse-glow"></div>
                        <div className="absolute inset-2 rounded-full bg-slate-800 border-2 border-slate-700"></div>
                        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 shadow-inner"></div>
                         <div className="absolute inset-0 flex items-center justify-center text-indigo-400">
                             <span className="text-sm font-bold tracking-widest animate-pulse">LIVE</span>
                         </div>
                    </div>
                    <p className="text-xs text-slate-500">Voice session is active. Click stop when finished.</p>
                </div>

                {/* User's Transcript */}
                 <div className="w-full h-full flex flex-col justify-end items-end text-right">
                    <div className="flex items-center gap-2 mb-4">
                        <h3 className="font-bold text-slate-400">You</h3>
                         <div className="w-8 h-8 flex-shrink-0 bg-indigo-900/50 rounded-full flex items-center justify-center border border-slate-700">
                           <UserIcon className="w-5 h-5 text-indigo-400" />
                        </div>
                    </div>
                    <p className="text-slate-200 text-lg leading-relaxed transition-all min-h-[3em]">
                        {transcript.user}
                    </p>
                </div>
            </div>

            {error && (
                <div className="mt-6 p-3 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-sm max-w-2xl text-center">
                    <p><strong>Error:</strong> {error}</p>
                </div>
            )}
            
            <div className="flex-shrink-0 mt-12">
                <button
                    onClick={onClose}
                    title="Stop Listening"
                    className="group w-20 h-20 bg-red-800/50 hover:bg-red-700/70 border-2 border-red-500/50 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.5)]"
                >
                    <StopIcon className="w-8 h-8 text-white transition-transform group-hover:scale-110" />
                </button>
            </div>
        </div>
    </div>
  );
};

export default LiveChatOverlay;