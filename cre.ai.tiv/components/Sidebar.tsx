import React, { useState, useMemo, useRef, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType, Conversation } from '../types';
import { PlusIcon, TrashIcon, SearchIcon, PencilIcon, CheckIcon, FolderIcon } from './Icons';
import PersonaManager from './PersonaManager';
import TaskManager from './TaskManager';

interface SidebarProps {
  activePanel: 'projects' | 'personas' | 'tasks';
}

const Sidebar: React.FC<SidebarProps> = ({ activePanel }) => {
  const { 
    conversations, 
    activeConversationId, 
    handleNewChat, 
    setActiveConversationId, 
    handleDeleteChat, 
    handleRenameConversation 
  } = useContext(AppContext) as AppContextType;

  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempTitle, setTempTitle] = useState('');
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingId]);

  const handleRenameStart = (convo: Conversation) => {
    setEditingId(convo.id);
    setTempTitle(convo.title);
  };

  const handleRenameSave = () => {
    if (editingId && tempTitle.trim()) {
      handleRenameConversation(editingId, tempTitle.trim());
    }
    setEditingId(null);
  };

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) {
      return conversations;
    }
    const lowercasedQuery = searchQuery.toLowerCase();
    return conversations.filter(convo => 
        convo.title.toLowerCase().includes(lowercasedQuery) ||
        convo.chatHistory.some(m => m.parts[0].text.toLowerCase().includes(lowercasedQuery))
    );
  }, [conversations, searchQuery]);


  const renderPanelContent = () => {
    switch(activePanel) {
      case 'projects':
        return (
           <>
                <header className="p-2.5 flex-shrink-0 flex items-center justify-between border-b border-white/10">
                    <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">Projects</h2>
                    <button
                        onClick={handleNewChat}
                        title="New Project"
                        className="text-slate-400 hover:text-white transition-colors"
                    >
                        <PlusIcon className="w-5 h-5" />
                    </button>
                </header>
                <div className="p-2">
                    <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="w-4 h-4 text-slate-500" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search projects"
                        className="w-full bg-black/20 text-slate-300 placeholder-slate-500 rounded-md py-1.5 pl-9 pr-3 text-sm border border-white/10 focus:ring-1 focus:ring-indigo-500 focus:outline-none focus:border-indigo-500"
                    />
                    </div>
                </div>
                <nav className="flex-1 overflow-y-auto px-2 space-y-1">
                    {filteredConversations.map((convo) => {
                    const isActive = convo.id === activeConversationId;
                    return (
                        <div
                        key={convo.id}
                        onClick={() => setActiveConversationId(convo.id)}
                        className={`group flex items-center justify-between p-2 text-sm rounded-md cursor-pointer transition-colors relative ${
                            isActive
                            ? 'bg-indigo-600/20 text-white'
                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                        }`}
                        >
                        <div className={`absolute left-0 top-0 h-full w-0.5 rounded-r-full ${isActive ? 'bg-indigo-400' : ''}`} />
                        {editingId === convo.id ? (
                            <div className="flex items-center gap-2 flex-1 ml-1.5">
                            <input
                                ref={renameInputRef}
                                type="text"
                                value={tempTitle}
                                onClick={e => e.stopPropagation()}
                                onChange={e => setTempTitle(e.target.value)}
                                onBlur={handleRenameSave}
                                onKeyDown={e => {
                                if (e.key === 'Enter') handleRenameSave();
                                if (e.key === 'Escape') setEditingId(null);
                                }}
                                className="bg-slate-900 text-white rounded px-1 py-0.5 w-full text-sm"
                            />
                            <button onClick={e => { e.stopPropagation(); handleRenameSave(); }} className="text-indigo-400 hover:text-white"><CheckIcon className="w-5 h-5" /></button>
                            </div>
                        ) : (
                            <>
                            <div className="flex items-center gap-3 truncate ml-1.5">
                                <FolderIcon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                                <span className="truncate">{convo.title}</span>
                            </div>
                            <div className="flex items-center">
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={e => { e.stopPropagation(); handleRenameStart(convo); }} className="text-slate-500 hover:text-white p-1" aria-label="Rename project"><PencilIcon className="w-4 h-4" /></button>
                                    <button onClick={e => { e.stopPropagation(); handleDeleteChat(convo.id); }} className="text-slate-500 hover:text-red-500 p-1" aria-label="Delete project"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            </div>
                            </>
                        )}
                        </div>
                    );
                    })}
                </nav>
            </>
        );
      case 'personas':
        return <PersonaManager />;
      case 'tasks':
        return <TaskManager />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-lg text-slate-300 border-r border-white/5">
      {renderPanelContent()}
    </div>
  );
};

export default Sidebar;