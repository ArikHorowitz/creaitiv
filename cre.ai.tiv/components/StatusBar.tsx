import React, { useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType } from '../types';
import { PersonaIcon } from './PersonaIcon';
import { ChatBubbleIcon, SearchIcon, ImageIcon } from './Icons';

const StatusBar: React.FC = () => {
    const { 
        activeConversation,
        activePersonaId,
        personas,
        isLoading,
        focusedItemId
    } = useContext(AppContext) as AppContextType;

    const activePersona = personas.find(p => p.id === activePersonaId);
    const mode = activeConversation?.mode || 'chat';

    const ModeInfo = {
        chat: { icon: ChatBubbleIcon, label: 'Dialogue' },
        search: { icon: SearchIcon, label: 'Search' },
        imagine: { icon: ImageIcon, label: 'Imagine' }
    }[mode];

    const focusedItemStats = useMemo(() => {
        if (!focusedItemId || !activeConversation || !activeConversation.zones) return null;
        
        let item = null;
        for (const zone of activeConversation.zones) {
            const foundItem = zone.items.find(i => i.id === focusedItemId);
            if (foundItem) {
                item = foundItem;
                break;
            }
        }
        if (!item) return null;

        const charCount = item.content.length;
        const wordCount = item.content.trim().split(/\s+/).filter(Boolean).length;
        
        return { charCount, wordCount };
    }, [focusedItemId, activeConversation]);

    return (
        <footer className="h-6 bg-[#1a1a21] text-slate-400 flex items-center justify-between px-3 text-xs flex-shrink-0 border-t border-white/5">
            <div className="flex items-center gap-4">
                <button className="flex items-center gap-1.5 hover:bg-white/10 px-1 rounded-sm text-slate-300">
                    {activePersona && <PersonaIcon icon={activePersona.icon} color={activePersona.color} size="sm" noBg />}
                    <span>{activePersona?.name || 'No Persona'}</span>
                </button>
                <div className="w-px h-3 bg-white/20"></div>
                <button className="flex items-center gap-1.5 hover:bg-white/10 px-1 rounded-sm">
                    <ModeInfo.icon className="w-3.5 h-3.5" />
                    <span>{ModeInfo.label}</span>
                </button>
                 {isLoading && (
                    <>
                        <div className="w-px h-3 bg-white/20"></div>
                        <div className="flex items-center gap-1.5 px-1 text-slate-300">
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            <span>Working...</span>
                        </div>
                    </>
                 )}
            </div>
            <div className="flex items-center gap-4">
                 {focusedItemStats && (
                    <>
                        <div className="flex items-center gap-2">
                            <span>Chars: <span className="text-slate-300 font-medium">{focusedItemStats.charCount}</span></span>
                            <span>Words: <span className="text-slate-300 font-medium">{focusedItemStats.wordCount}</span></span>
                        </div>
                        <div className="w-px h-3 bg-white/20"></div>
                    </>
                 )}
                 <span className="font-mono text-[10px] tracking-widest opacity-50">cre.AI.tiv</span>
            </div>
        </footer>
    );
};

export default StatusBar;