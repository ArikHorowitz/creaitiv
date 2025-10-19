
import React, { useState, useRef, DragEvent, useEffect, useContext } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { NexusItem, AppContextType, Zone } from '../types';
import { AppContext } from '../context/AppContext';
import { CodeBracketIcon, DocumentTextIcon, DownloadIcon, CopyIcon, LightbulbIcon, GripVerticalIcon, TrashIcon, ArrowsPointingInIcon, PencilIcon, ChatBubbleUpIcon, GridIcon, PaperAirplaneIcon, Bars3BottomLeftIcon, FolderPlusIcon, ChevronDownIcon, ChevronRightIcon, ClipboardDocumentListIcon } from './Icons';
import CodeBlock from './CodeBlock';
import MarkdownToolbar from './MarkdownToolbar';
import CodeEditor from './CodeEditor';

const CanvasPane: React.FC = () => {
    const context = useContext(AppContext);
    if (!context) return null; // Should not happen within AppProvider

    const {
        activeConversation,
        aggregatedCanvasContent,
        selectedNexusItemIds,
        stagedNexusContext,
        isMerging,
        isGeneratingTasks,
        isLoading,
        handleNexusAction,
        handleNexusItemAction,
        handleSendItemAsPrompt,
        setIsPublishView,
        handleCreateNexusItem,
        handleUpdateNexusItem,
        handleDeleteNexusItem,
        setSelectedNexusItemIds,
        focusedItemId,
        setFocusedItemId,
        handleMergeItems,
        handleStageItemForReply,
        handleCreateZone,
        handleUpdateZone,
        handleDeleteZone,
        handleReorderZones,
        handleReorderItems,
        handleGenerateTasksFromItem,
    } = context;

  const zones = activeConversation?.zones || [];
  const [editingItem, setEditingItem] = useState<{id: string; field: 'title' | 'content'} | null>(null);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [dragState, setDragState] = useState<{ type: 'item' | 'zone' | null, id: string | null, sourceZoneId?: string }>({});

  useEffect(() => {
    if (editingItem?.field === 'content' && contentTextareaRef.current) {
      contentTextareaRef.current.style.height = 'auto';
      contentTextareaRef.current.style.height = `${contentTextareaRef.current.scrollHeight}px`;
    }
  }, [editedContent, editingItem]);
  
  // --- Drag & Drop Handlers ---
  const handleDragStart = (e: DragEvent, type: 'item' | 'zone', id: string, sourceZoneId?: string) => {
    setDragState({ type, id, sourceZoneId });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id); // Necessary for Firefox
  };

  const handleDragEnd = () => {
    setDragState({});
  };

  const handleDrop = (e: DragEvent, destZoneId: string, destIndex?: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    const { type, id, sourceZoneId } = dragState;
    if (!type || !id) return;

    if (type === 'zone') {
        const fromIndex = zones.findIndex(z => z.id === id);
        const toIndex = zones.findIndex(z => z.id === destZoneId);
        if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
            const reordered = [...zones];
            const [moved] = reordered.splice(fromIndex, 1);
            reordered.splice(toIndex, 0, moved);
            handleReorderZones(reordered);
        }
    } else if (type === 'item') {
        if (!sourceZoneId) return;

        const sourceZone = zones.find(z => z.id === sourceZoneId);
        if (!sourceZone) return;

        const sourceIndex = sourceZone.items.findIndex(i => i.id === id);
        if (sourceIndex === -1) return;
        
        // If destIndex is not provided, it means we are dropping on the zone, so add to the end
        const finalDestIndex = destIndex ?? zones.find(z => z.id === destZoneId)?.items.length ?? 0;

        handleReorderItems({
            sourceZoneId,
            sourceIndex,
            destZoneId,
            destIndex: finalDestIndex,
        });
    }
    setDragState({});
  };


  const handleTitleBlur = (itemId: string, value: string) => {
    handleUpdateNexusItem(itemId, { title: value });
    setEditingItem(null);
  }

  const handleContentSave = (itemId: string) => {
    handleUpdateNexusItem(itemId, { content: editedContent });
    setEditingItem(null);
    setEditedContent('');
  }
  
  const handleContentCancel = () => {
    setEditingItem(null);
    setEditedContent('');
  }

  const handleStartEditingContent = (item: NexusItem) => {
    setEditingItem({ id: item.id, field: 'content' });
    setEditedContent(item.content);
  }
  
  const handleCheckboxChange = (itemId: string, isChecked: boolean) => {
    setSelectedNexusItemIds(
        isChecked
            ? [...selectedNexusItemIds, itemId]
            : selectedNexusItemIds.filter(id => id !== itemId)
    );
  };
  
  const handleZoneTitleSave = (zoneId: string, title: string) => {
    handleUpdateZone(zoneId, { title });
    setEditingZoneId(null);
  };

  const markdownComponents = {
    code: ({node, inline, className, children, ...props}: any) => (
      <CodeBlock inline={inline} className={className}>{children}</CodeBlock>
    ),
    p: ({node, ...props}: any) => <p className="mb-2 last:0" {...props} />,
  };

  const IconForType: React.FC<{type: NexusItem['type']}> = ({ type }) => {
    switch(type) {
      case 'code': return <CodeBracketIcon className="w-5 h-5 text-slate-400" />;
      case 'user':
      case 'text':
      default: return <DocumentTextIcon className="w-5 h-5 text-slate-400" />;
    }
  };
  
  const allItemsCount = zones.reduce((sum, zone) => sum + zone.items.length, 0);

  return (
    <div className="flex flex-col h-full bg-transparent flex-1">
      <header className="p-2.5 flex-shrink-0 flex items-center justify-between border-b border-white/10 bg-slate-900/50 backdrop-blur-sm z-10">
        <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">The Canvas</h2>
        <div className="flex items-center gap-2">
            {selectedNexusItemIds.length > 1 && (
                <button
                    onClick={handleMergeItems}
                    disabled={isMerging || isLoading}
                    title="Merge selected items"
                    className="flex items-center gap-1.5 px-3 h-7 rounded-md bg-indigo-600/20 hover:bg-indigo-600/40 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-indigo-300 hover:text-white transition-all shadow-sm border border-indigo-500/30 hover:border-indigo-500/50"
                >
                    {isMerging ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> : <ArrowsPointingInIcon className="w-4 h-4" />}
                    <span className="text-sm font-medium">Merge ({selectedNexusItemIds.length})</span>
                </button>
            )}

            {allItemsCount > 0 && selectedNexusItemIds.length < 2 && (
                 <div className="flex items-center p-0.5 bg-slate-800/50 rounded-md border border-slate-700/50">
                    <button onClick={() => handleNexusAction('explain', aggregatedCanvasContent)} disabled={isLoading} title="Explain Canvas" className="flex items-center gap-1.5 px-2 py-1 rounded-md text-slate-300 hover:bg-slate-700 hover:text-white text-xs disabled:text-slate-500 disabled:cursor-wait">
                        <ChatBubbleUpIcon className="w-4 h-4" /> Explain
                    </button>
                     <button onClick={() => handleNexusAction('improve', aggregatedCanvasContent)} disabled={isLoading} title="Improve Canvas" className="flex items-center gap-1.5 px-2 py-1 rounded-md text-slate-300 hover:bg-slate-700 hover:text-white text-xs disabled:text-slate-500 disabled:cursor-wait">
                        <LightbulbIcon className="w-4 h-4" /> Improve
                    </button>
                </div>
            )}
            
            <button onClick={handleCreateZone} title="Add new Zone" className="flex items-center justify-center w-7 h-7 rounded-md hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
                <FolderPlusIcon className="w-5 h-5" />
            </button>
            <div className="w-px h-5 bg-slate-700 mx-1"></div>
            <button
                onClick={() => setIsPublishView(true)}
                disabled={allItemsCount === 0}
                title="Publish & Export Canvas"
                className="flex items-center gap-1.5 px-3 h-7 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white transition-all shadow-sm"
            >
                <DownloadIcon className="w-4 h-4" />
                <span className="text-sm font-medium">Export</span>
            </button>
        </div>
      </header>
      <main 
        className="flex-1 px-4 py-4 overflow-y-auto space-y-4 relative"
        onDragOver={(e) => e.preventDefault()}
        onClick={() => setFocusedItemId(null)}
      >
        {zones.map((zone) => (
           <div 
             key={zone.id}
             draggable
             onDragStart={(e) => handleDragStart(e, 'zone', zone.id)}
             onDragEnd={handleDragEnd}
             onDrop={(e) => handleDrop(e, zone.id)}
             onDragOver={(e) => e.preventDefault()}
             className={`p-2 rounded-lg bg-slate-800/20 border border-slate-700/30 transition-shadow hover:shadow-lg hover:shadow-black/20 ${dragState.type === 'zone' && dragState.id === zone.id ? 'opacity-30' : ''}`}
           >
                <header className="flex items-center gap-2 mb-2 p-1 rounded-md group">
                     <div className="cursor-move text-slate-600 group-hover:text-slate-400"><GripVerticalIcon className="w-5 h-5" /></div>
                    <button onClick={() => handleUpdateZone(zone.id, { isCollapsed: !zone.isCollapsed })} className="text-slate-500 hover:text-white">
                        {zone.isCollapsed ? <ChevronRightIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />}
                    </button>
                    {editingZoneId === zone.id ? (
                        <input
                            type="text"
                            defaultValue={zone.title}
                            autoFocus
                            onBlur={(e) => handleZoneTitleSave(zone.id, e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') (e.target as HTMLInputElement).blur(); }}
                            className="text-sm font-bold text-white bg-slate-700 rounded px-2 py-1 flex-1"
                        />
                    ) : (
                        <h3 onClick={() => setEditingZoneId(zone.id)} className="text-sm font-bold text-slate-300 hover:bg-slate-700/50 rounded px-2 py-1 cursor-text flex-1">{zone.title}</h3>
                    )}
                    <span className="text-xs font-mono text-slate-500 bg-slate-800/50 px-2 py-1 rounded-full">{zone.items.length}</span>
                     <button onClick={() => handleDeleteZone(zone.id)} className="text-slate-600 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4" /></button>
                </header>
                <div className={`zone-items-container ${zone.isCollapsed ? 'collapsed' : ''}`}>
                    <div className="zone-items-wrapper">
                         <div 
                           className="space-y-3 p-2"
                           onDrop={(e) => handleDrop(e, zone.id)}
                           onDragOver={(e) => e.preventDefault()}
                         >
                        {zone.items.map((item, index) => {
                            const isEditingContent = editingItem?.id === item.id && editingItem.field === 'content';
                            const isEditingTitle = editingItem?.id === item.id && editingItem.field === 'title';
                            const isSelected = selectedNexusItemIds.includes(item.id);
                            const isStaged = stagedNexusContext?.id === item.id;
                            const isFocused = focusedItemId === item.id && !editingItem;
                            const isDragging = dragState.type === 'item' && dragState.id === item.id;

                            return (
                               <div
                                key={item.id}
                                draggable={!editingItem}
                                onDragStart={(e) => { e.stopPropagation(); handleDragStart(e, 'item', item.id, zone.id); }}
                                onDragEnd={handleDragEnd}
                                onDrop={(e) => { e.stopPropagation(); handleDrop(e, zone.id, index); }}
                                onClick={(e) => { e.stopPropagation(); setFocusedItemId(item.id); }}
                                className={`group relative rounded-lg transition-all duration-300 border bg-slate-800/40 backdrop-blur-sm animate-slide-in-down ${editingItem?.id === item.id ? 'shadow-lg shadow-indigo-500/20 border-indigo-500/50' : 'border-slate-700/50 hover:border-indigo-500/30'} ${isStaged ? 'ring-2 ring-violet-500' : ''} ${isFocused ? 'border-indigo-500/40' : ''} ${isDragging ? 'opacity-30' : ''} ${(focusedItemId && !isFocused) ? 'canvas-item-dimmed' : ''}`}
                              >
                                {/* Item content as before */}
                                 <div className={`flex items-center gap-3 p-3 rounded-t-lg ${isSelected ? 'bg-slate-800/60' : 'bg-slate-900/60'}`}>
                                    <input type="checkbox" checked={isSelected} onChange={(e) => handleCheckboxChange(item.id, e.target.checked)} onClick={(e) => e.stopPropagation()} className="w-4 h-4 bg-slate-900 border-slate-600 rounded text-indigo-500 focus:ring-indigo-600 focus:ring-offset-slate-800 cursor-pointer flex-shrink-0" />
                                    <div className="cursor-move text-slate-600 group-hover:text-slate-400 transition-opacity"><GripVerticalIcon className="w-5 h-5" /></div>
                                    <IconForType type={item.type} />
                                    {isEditingTitle ? <input type="text" defaultValue={item.title} autoFocus onBlur={(e) => handleTitleBlur(item.id, e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') (e.target as HTMLInputElement).blur(); }} className="font-semibold text-sm text-slate-200 bg-slate-700/80 rounded px-2 py-1 w-full" />
                                    : <h3 onClick={(e) => { e.stopPropagation(); setEditingItem({id: item.id, field: 'title'})}} className="font-semibold text-sm text-slate-300 hover:bg-slate-700/50 rounded px-2 py-1 cursor-text w-full">{item.title}</h3> }
                                    <div className="ml-auto flex items-center gap-1">
                                        <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(item.content); }} title="Copy content" className="p-1.5 rounded-full text-slate-500 hover:text-white hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"><CopyIcon className="w-4 h-4"/></button>
                                        <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Are you sure you want to delete this item?')) handleDeleteNexusItem(item.id); }} title="Delete item" className="p-1.5 rounded-full text-slate-500 hover:text-red-500 hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4"/></button>
                                    </div>
                                </div>
                                <div className="p-4" onClick={e => e.stopPropagation()}>
                                    {isEditingContent ? (
                                        <div className="mt-2 relative">
                                            {item.type === 'code' ? <CodeEditor value={editedContent} onChange={setEditedContent} /> : <>
                                            <MarkdownToolbar textareaRef={contentTextareaRef} onContentChange={setEditedContent} />
                                            <textarea ref={contentTextareaRef} value={editedContent} autoFocus onChange={(e) => setEditedContent(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') handleContentCancel(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleContentSave(item.id); }} className="text-sm text-slate-200 bg-slate-900/50 focus:bg-slate-900 rounded-md w-full resize-none focus:outline-none min-h-[150px] p-3 leading-6 font-sans prose prose-invert prose-sm" placeholder="Edit content in Markdown..." /> </> }
                                            <div className="flex justify-end items-center gap-3 mt-3">
                                                <span className="text-xs text-slate-500 mr-auto"><span className="font-semibold text-slate-400">Esc</span> to cancel, <span className="font-semibold text-slate-400">Cmd+Enter</span> to save</span>
                                                <button onClick={handleContentCancel} className="px-4 py-1.5 text-sm font-semibold text-slate-300 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors">Cancel</button>
                                                <button onClick={() => handleContentSave(item.id)} className="px-4 py-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-500 transition-colors">Save Changes</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div onClick={() => handleStartEditingContent(item)} className="prose prose-invert prose-sm max-w-none text-slate-300 hover:bg-slate-700/50 rounded p-2 cursor-text min-h-[40px]">
                                            {/* FIX: Use `remarkGfm` which is imported, not the undefined `gfm`. */}
                                            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{item.content || <span className="text-slate-500 italic flex items-center gap-2"><PencilIcon className="w-3.5 h-3.5"/>Click to add content...</span>}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                                {isFocused && (
                                    <div className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-[calc(100%_+_8px)] z-20 flex items-center gap-1 p-1 bg-slate-900/80 backdrop-blur-sm border border-slate-700/60 shadow-2xl rounded-lg animate-slide-in-up">
                                        <button onClick={(e) => { e.stopPropagation(); handleSendItemAsPrompt(item.content); }} title="Send as Prompt" className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-slate-700 text-slate-300 hover:text-white"><PaperAirplaneIcon className="w-4 h-4"/><span className="text-xs">Prompt</span></button>
                                        <button onClick={(e) => { e.stopPropagation(); handleStageItemForReply(item); }} title="Stage for Reply" className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-slate-700 text-slate-300 hover:text-white"><ChatBubbleUpIcon className="w-4 h-4"/><span className="text-xs">Reply</span></button>
                                        <div className="h-4 w-px bg-slate-700 mx-1"></div>
                                        <button onClick={(e) => { e.stopPropagation(); handleNexusItemAction('improve', item.content); }} title="Improve" className="p-1.5 rounded-md hover:bg-slate-700 text-slate-300 hover:text-white"><LightbulbIcon className="w-4 h-4"/></button>
                                        <button onClick={(e) => { e.stopPropagation(); handleNexusItemAction('summarize', item.content); }} title="Summarize" className="p-1.5 rounded-md hover:bg-slate-700 text-slate-300 hover:text-white"><Bars3BottomLeftIcon className="w-4 h-4"/></button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleGenerateTasksFromItem(item.id); }}
                                            title="Generate Tasks"
                                            disabled={isGeneratingTasks && focusedItemId === item.id}
                                            className="p-1.5 rounded-md hover:bg-slate-700 text-slate-300 hover:text-white disabled:text-slate-500 disabled:cursor-wait"
                                        >
                                            {isGeneratingTasks && focusedItemId === item.id ? (
                                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                                            ) : (
                                                <ClipboardDocumentListIcon className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                )}
                              </div>
                            );
                        })}
                         </div>
                    </div>
                </div>
           </div>
        ))}
        {allItemsCount === 0 && (
             <div className="text-center text-slate-600 pt-10 flex flex-col items-center gap-6">
                <GridIcon className="w-16 h-16 text-slate-700/50" />
                <div>
                    <h3 className="font-bold text-slate-500">The Canvas is Your Crucible</h3>
                    <p className="text-sm mt-2 max-w-md mx-auto">This is where your ideas are forged. Follow these steps to begin building your project:</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-8 text-sm text-left bg-slate-800/50 p-6 rounded-lg border border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center font-bold text-indigo-400">1</div>
                        <div>
                            <p className="font-semibold text-slate-400">Brainstorm</p>
                            <p className="text-xs text-slate-500">Use the Dialogue Zone</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center font-bold text-indigo-400">2</div>
                        <div>
                            <p className="font-semibold text-slate-400">Curate</p>
                            <p className="text-xs text-slate-500">Click '+' on key insights</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center font-bold text-indigo-400">3</div>
                        <div>
                            <p className="font-semibold text-slate-400">Synthesize</p>
                            <p className="text-xs text-slate-500">Organize and merge here</p>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default CanvasPane;
