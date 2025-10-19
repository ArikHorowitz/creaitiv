import React, { createContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import type { Chat } from '@google/genai';
import { createChatSession, generateTitle, performSearch, generateImage, synthesizeContent, generateTasks } from '../services/geminiService';
import type { Message, Conversation, ImagePart, NexusItem, AppContextType, Persona, Task, CognitiveMode, Zone } from '../types';
import { AVAILABLE_MODELS } from '../config';

export const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_PERSONAS: Persona[] = [
    {
        id: 'default-1',
        name: 'Creative Assistant',
        icon: 'bot',
        color: 'cyan',
        systemInstruction: 'You are a helpful and creative assistant named cre.AI.tiv. Format your responses using markdown for readability, including code snippets when appropriate. Be friendly, encouraging, and aim to spark new ideas.'
    },
    {
        id: 'default-2',
        name: 'Technical Analyst',
        icon: 'cpu-chip',
        color: 'amber',
        systemInstruction: 'You are a senior technical analyst. Provide clear, concise, and accurate information. When dealing with code, prioritize efficiency, best practices, and security. Explain complex topics methodically.'
    }
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isPublishView, setIsPublishView] = useState(false);
  const [selectedNexusItemIds, setSelectedNexusItemIds] = useState<string[]>([]);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [isGeneratingTasks, setIsGeneratingTasks] = useState<boolean>(false);
  const [stagedNexusContext, setStagedNexusContext] = useState<NexusItem | null>(null);
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
  const [cognitiveMode, setCognitiveMode] = useState<CognitiveMode>('GENERATE');
  
  // --- New Persona State ---
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);

  const initialMessage: Message = useMemo(() => ({
    role: 'model',
    parts: [{ text: "Hello! I'm your creative assistant. Let's build something extraordinary." }],
    personaId: 'default-1'
  }), []);

  // Load state from localStorage on initial render
  useEffect(() => {
    try {
      const savedConversations = localStorage.getItem('conversations');
      const savedActiveId = localStorage.getItem('activeConversationId');
      const savedPersonas = localStorage.getItem('personas');
      const savedActivePersonaId = localStorage.getItem('activePersonaId');

      const loadedPersonas = savedPersonas ? JSON.parse(savedPersonas) : DEFAULT_PERSONAS;
      setPersonas(loadedPersonas);
      setActivePersonaId(savedActivePersonaId && loadedPersonas.some((p: Persona) => p.id === savedActivePersonaId) ? savedActivePersonaId : loadedPersonas[0]?.id || null);

      if (savedConversations) {
        const parsedConversations: Conversation[] = JSON.parse(savedConversations);
        if (parsedConversations.length > 0) {
          const migratedConversations = parsedConversations.map(c => {
             const newConversation: Conversation = {
                id: c.id,
                title: c.title,
                chatHistory: c.chatHistory || c.chatA?.history || [initialMessage],
                zones: c.zones || [],
                tasks: c.tasks || [],
                mode: c.mode || 'chat',
             };

             // --- Data Migration for Zones ---
             if ((c.nexusItems && c.nexusItems.length > 0) && newConversation.zones.length === 0) {
                newConversation.zones.push({
                    id: `zone-${Date.now()}`,
                    title: 'Uncategorized',
                    isCollapsed: false,
                    items: c.nexusItems,
                });
             }
             if (c.workspaceContent && newConversation.zones.length === 0) {
                 newConversation.zones.push({
                     id: `zone-${Date.now()}`,
                     title: 'Migrated Workspace',
                     isCollapsed: false,
                     items: [{ id: 'migrated', type: 'text', title: 'Migrated Content', content: c.workspaceContent }]
                 });
             }
             delete newConversation.nexusItems; // Clean up old structure
             return newConversation;
          });
          setConversations(migratedConversations);
          const activeId = savedActiveId && migratedConversations.some(c => c.id === savedActiveId) ? savedActiveId : migratedConversations[0].id;
          setActiveConversationId(activeId);
          return;
        }
      }
    } catch (e) {
      console.error("Failed to load state from localStorage", e);
    }
    handleNewChat();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Save state to localStorage
  useEffect(() => {
    try {
        if (conversations.length > 0) localStorage.setItem('conversations', JSON.stringify(conversations));
        if (activeConversationId) localStorage.setItem('activeConversationId', activeConversationId);
        if (personas.length > 0) localStorage.setItem('personas', JSON.stringify(personas));
        if (activePersonaId) localStorage.setItem('activePersonaId', activePersonaId);
    } catch (e) {
        console.error("Failed to save state to localStorage", e);
    }
  }, [conversations, activeConversationId, personas, activePersonaId]);

  const activeConversation = useMemo(() => {
    return conversations.find(c => c.id === activeConversationId);
  }, [conversations, activeConversationId]);
  
  const activePersona = useMemo(() => {
    return personas.find(p => p.id === activePersonaId);
  }, [personas, activePersonaId]);

  useEffect(() => {
    if (activeConversation && activePersona) {
      try {
        setChatSession(createChatSession(
            activeConversation.chatHistory, 
            AVAILABLE_MODELS[0].id, 
            activePersona.systemInstruction
        ));
      } catch (e: any) {
        setError(e.message);
        console.error(e);
      }
    }
    setSelectedNexusItemIds([]);
    setStagedNexusContext(null);
    setFocusedItemId(null);
    setCognitiveMode('GENERATE'); // Reset to default mode on conversation change
  }, [activeConversation, activePersona]);

  const updateConversation = useCallback((id: string, updates: Partial<Conversation>) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates } : c))
    );
  }, []);
  
  const handleHistoryUpdate = useCallback((newHistory: Message[]) => {
      if (!activeConversationId) return;
      updateConversation(activeConversationId, { chatHistory: newHistory });
  }, [activeConversationId, updateConversation]);

  const handleSendMessage = async (message: string, images: ImagePart[] = []) => {
    if (!activeConversationId || !activeConversation || !activePersonaId) return;

    setIsLoading(true);
    setError(null);
    
    let finalMessage = message;
    if (stagedNexusContext) {
      const contextType = stagedNexusContext.type === 'code' ? 'javascript\n' : ''; // Simple language hint
      finalMessage = `CONTEXT from "${stagedNexusContext.title}":\n\n\`\`\`${contextType}${stagedNexusContext.content}\n\`\`\`\n\n---\n\nPROMPT:\n${message}`;
      setStagedNexusContext(null);
    }

    const currentHistory = activeConversation.chatHistory;
    const historyWithoutInitial = currentHistory.length === 1 && currentHistory[0].parts[0].text === initialMessage.parts[0].text
        ? []
        : currentHistory;
    
    const userMessage: Message = { role: 'user', parts: [{ text: finalMessage }], images: images.length > 0 ? images : undefined };
    const optimisticHistory = [...historyWithoutInitial, userMessage];
    handleHistoryUpdate(optimisticHistory);

    if (optimisticHistory.length === 1 && activeConversation.title === 'New Project') { 
        generateTitle(message).then(title => {
            updateConversation(activeConversationId, { title });
        });
    }

    try {
        switch (activeConversation.mode) {
            case 'search':
                const searchResult = await performSearch(message); // User message is passed for search
                const searchModelMessage: Message = { role: 'model', parts: [{ text: searchResult.text }], groundingChunks: searchResult.groundingChunks, personaId: activePersonaId };
                handleHistoryUpdate([...optimisticHistory, searchModelMessage]);
                break;
            case 'imagine':
                const imageResult = await generateImage(message); // User message is passed for image gen
                const imageModelMessage: Message = { role: 'model', parts: [{ text: '' }], images: [imageResult], personaId: activePersonaId };
                handleHistoryUpdate([...optimisticHistory, imageModelMessage]);
                break;
            case 'chat':
            default:
                if (!chatSession) throw new Error("Chat session not initialized.");
                const stream = await chatSession.sendMessageStream(finalMessage); // Send final message
                let modelResponse = '';
                const placeholderHistory = [...optimisticHistory, { role: 'model', parts: [{ text: '' }], personaId: activePersonaId }];
                handleHistoryUpdate(placeholderHistory);

                for await (const chunk of stream) {
                    modelResponse += chunk.text;
                    const streamingHistory = [...optimisticHistory, { role: 'model', parts: [{ text: modelResponse }], personaId: activePersonaId }];
                    handleHistoryUpdate(streamingHistory);
                }
                break;
        }
    } catch (e: any) {
        console.error(e);
        const errorMessage = e.message || "An unknown error occurred.";
        setError(`Error in ${activeConversation.mode} mode: ${errorMessage}`);
        handleHistoryUpdate(optimisticHistory);
    } finally {
        setIsLoading(false);
    }
  };

  const handleNewChat = useCallback(() => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: 'New Project',
      chatHistory: [initialMessage],
      zones: [{id: `zone-${Date.now()}`, title: 'Main', isCollapsed: false, items: []}],
      tasks: [],
      mode: 'chat',
    };
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
    setIsPublishView(false);
  }, [initialMessage]);

  const handleDeleteChat = (id: string) => {
    const newConversations = conversations.filter(c => c.id !== id);
    setConversations(newConversations);

    if (activeConversationId === id) {
      if (newConversations.length > 0) {
        setActiveConversationId(newConversations[0].id);
      } else {
        handleNewChat(); // Creates a new chat and sets it active
      }
    }
  };

  const handleRenameConversation = (id: string, newTitle: string) => updateConversation(id, { title: newTitle });
  const handleSetMode = (mode: Conversation['mode']) => activeConversationId && updateConversation(activeConversationId, { mode });

  const handleAddToNexus = (content: string, type: 'text' | 'code') => {
    if (!activeConversationId || !activeConversation) return;
    const newItem: NexusItem = { id: Date.now().toString(), type, title: type === 'code' ? 'Code Snippet' : 'Essence', content };
    
    const updatedZones = [...activeConversation.zones];
    if (updatedZones.length === 0) {
        updatedZones.push({ id: `zone-${Date.now()}`, title: 'Main', isCollapsed: false, items: [] });
    }
    updatedZones[0].items.unshift(newItem); // Add to the top of the first zone
    updateConversation(activeConversationId, { zones: updatedZones });
  };
  
  const handleCreateNexusItem = (type: 'text' | 'code') => {
    if (!activeConversationId || !activeConversation) return;
    const newItem: NexusItem = { id: Date.now().toString(), type, title: type === 'code' ? 'New Code Snippet' : 'New Text Item', content: '' };
    
    const updatedZones = [...activeConversation.zones];
    if (updatedZones.length === 0) {
        updatedZones.push({ id: `zone-${Date.now()}`, title: 'Main', isCollapsed: false, items: [] });
    }
    updatedZones[0].items.unshift(newItem); // Add to the top of the first zone
    updateConversation(activeConversationId, { zones: updatedZones });
  };

  const handleUpdateNexusItem = (itemId: string, updates: Partial<NexusItem>) => {
    if (!activeConversationId || !activeConversation) return;
    const updatedZones = activeConversation.zones.map(zone => ({
        ...zone,
        items: zone.items.map(item => item.id === itemId ? { ...item, ...updates } : item)
    }));
    updateConversation(activeConversationId, { zones: updatedZones });
  };
  
  const handleDeleteNexusItem = (itemId: string) => {
      if (!activeConversationId || !activeConversation) return;
      const updatedZones = activeConversation.zones.map(zone => ({
          ...zone,
          items: zone.items.filter(item => item.id !== itemId)
      }));
      updateConversation(activeConversationId, { zones: updatedZones });
  };

  const handleNexusAction = (action: 'explain' | 'improve' | 'sendAsPrompt', text: string) => {
    let prompt = '';
    switch (action) {
      case 'explain':
        prompt = `Please provide a high-level explanation of the following collected content. Summarize its key themes, purpose, and potential implications:\n\n---\n\n${text}`;
        break;
      case 'improve':
        prompt = `Review the following content and provide specific suggestions for improvement. Focus on clarity, coherence, and impact. If there are code snippets, suggest optimizations or best practices:\n\n---\n\n${text}`;
        break;
      case 'sendAsPrompt':
        // This action is now handled by handleSendItemAsPrompt for individual items
        // For a global action, it would simply send the whole text, which can be done manually.
        // Or we can implement it to fill the chat input. For now, we focus on AI actions.
        prompt = text;
        break;
    }
    setCognitiveMode('GENERATE'); // Switch focus to the dialogue
    handleSendMessage(prompt);
  };

  const handleNexusItemAction = (action: 'explain' | 'improve' | 'summarize', content: string) => {
    let prompt = '';
    switch (action) {
        case 'explain': prompt = `Explain the following:\n\n---\n\n${content}`; break;
        case 'improve': prompt = `Improve the following:\n\n---\n\n${content}`; break;
        case 'summarize': prompt = `Summarize the following:\n\n---\n\n${content}`; break;
    }
    setCognitiveMode('GENERATE');
    handleSendMessage(prompt);
  };
  
  const handleSendItemAsPrompt = (content: string) => {
    setCognitiveMode('GENERATE');
    handleSendMessage(content);
  };

  const handleMergeItems = async () => {
    if (!activeConversation || selectedNexusItemIds.length < 2) return;
    setIsMerging(true);
    setError(null);
    try {
        const itemsToMerge: NexusItem[] = [];
        let firstItemZoneId: string | null = null;

        activeConversation.zones.forEach(zone => {
            zone.items.forEach(item => {
                if (selectedNexusItemIds.includes(item.id)) {
                    itemsToMerge.push(item);
                    if (!firstItemZoneId) {
                        firstItemZoneId = zone.id;
                    }
                }
            });
        });

        const mergePrompt = `Synthesize the following blocks of content into a single, coherent text. Also, create a new, concise title for this merged content. Combine the ideas, improve the flow, remove redundancy, and create a unified piece. Preserve the original intent and information. The content itself should be formatted using Markdown.\n\n${itemsToMerge.map((item, index) => `---CONTENT BLOCK ${index + 1} (Original Title: ${item.title}):\n${item.content}\n---`).join('\n')}`;
        const { title, content } = await synthesizeContent(mergePrompt);
        const newItem: NexusItem = { id: Date.now().toString(), type: 'text', title: title, content: content };
        
        const targetZoneId = firstItemZoneId || activeConversation.zones[0]?.id;
        
        const updatedZones = activeConversation.zones.map(zone => {
            const remainingItems = zone.items.filter(item => !selectedNexusItemIds.includes(item.id));
            if (zone.id === targetZoneId) {
                return { ...zone, items: [newItem, ...remainingItems] };
            }
            return { ...zone, items: remainingItems };
        });

        updateConversation(activeConversation.id, { zones: updatedZones });
        setSelectedNexusItemIds([]);
    } catch (e: any) {
        console.error("Failed to merge items:", e);
        setError(e.message || "Failed to merge the selected items. Please try again.");
    } finally {
        setIsMerging(false);
    }
  };

  const handleStageItemForReply = (item: NexusItem) => {
    setCognitiveMode('GENERATE');
    setStagedNexusContext(item);
  };

  // --- Zone Handlers ---
  const handleCreateZone = () => {
    if (!activeConversationId) return;
    const newZone: Zone = {
        id: `zone-${Date.now()}`,
        title: 'New Zone',
        isCollapsed: false,
        items: []
    };
    const updatedZones = [newZone, ...(activeConversation?.zones || [])];
    updateConversation(activeConversationId, { zones: updatedZones });
  };
  
  const handleUpdateZone = (zoneId: string, updates: Partial<Zone>) => {
    if (!activeConversationId || !activeConversation) return;
    const updatedZones = activeConversation.zones.map(z => z.id === zoneId ? { ...z, ...updates } : z);
    updateConversation(activeConversationId, { zones: updatedZones });
  };

  const handleDeleteZone = (zoneId: string) => {
    if (!activeConversationId || !activeConversation || !window.confirm("Are you sure you want to delete this zone and all its items?")) return;
    const updatedZones = activeConversation.zones.filter(z => z.id !== zoneId);
    updateConversation(activeConversationId, { zones: updatedZones });
  };

  const handleReorderZones = (reorderedZones: Zone[]) => {
    if (!activeConversationId) return;
    updateConversation(activeConversationId, { zones: reorderedZones });
  };

  const handleReorderItems = (args: { sourceZoneId: string; sourceIndex: number; destZoneId: string; destIndex: number; }) => {
    if (!activeConversationId || !activeConversation) return;
    const { sourceZoneId, sourceIndex, destZoneId, destIndex } = args;

    let updatedZones = [...activeConversation.zones];
    const sourceZone = updatedZones.find(z => z.id === sourceZoneId);
    const destZone = updatedZones.find(z => z.id === destZoneId);

    if (!sourceZone || !destZone) return;

    // Remove the item from the source
    const [movedItem] = sourceZone.items.splice(sourceIndex, 1);

    // If it's the same zone, the destination index might need adjustment
    if (sourceZoneId === destZoneId && destIndex > sourceIndex) {
        destZone.items.splice(destIndex - 1, 0, movedItem);
    } else {
        destZone.items.splice(destIndex, 0, movedItem);
    }
    
    updateConversation(activeConversationId, { zones: updatedZones });
  };

  // --- Persona Handlers ---
  const handleCreatePersona = () => {
    const newPersona: Persona = {
        id: `persona-${Date.now()}`,
        name: 'New Persona',
        icon: 'lightbulb',
        color: 'fuchsia',
        systemInstruction: 'You are a helpful assistant.'
    };
    setPersonas(prev => [...prev, newPersona]);
  };

  const handleUpdatePersona = (id: string, updates: Partial<Persona>) => {
    setPersonas(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleDeletePersona = (id: string) => {
    const newPersonas = personas.filter(p => p.id !== id);
    setPersonas(newPersonas);
    if (activePersonaId === id) {
      setActivePersonaId(newPersonas.length > 0 ? newPersonas[0].id : null);
    }
  };
  
  // --- Task Handlers ---
    const handleCreateTask = (content: string, priority: Task['priority'] = 'medium') => {
        if (!activeConversationId || !activeConversation || !content.trim()) return;
        const newTask: Task = {
            id: `task-${Date.now()}`,
            content: content.trim(),
            isCompleted: false,
            priority,
        };
        const updatedTasks = [...activeConversation.tasks, newTask];
        updateConversation(activeConversationId, { tasks: updatedTasks });
    };

    const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
        if (!activeConversationId || !activeConversation) return;
        const updatedTasks = activeConversation.tasks.map(task =>
            task.id === taskId ? { ...task, ...updates } : task
        );
        updateConversation(activeConversationId, { tasks: updatedTasks });
    };

    const handleDeleteTask = (taskId: string) => {
        if (!activeConversationId || !activeConversation) return;
        const updatedTasks = activeConversation.tasks.filter(task => task.id !== taskId);
        updateConversation(activeConversationId, { tasks: updatedTasks });
    };

    const handleReorderTasks = (reorderedTasks: Task[]) => {
        if (!activeConversationId) return;
        updateConversation(activeConversationId, { tasks: reorderedTasks });
    };

    const handleGenerateTasksFromItem = async (itemId: string) => {
        if (!activeConversationId || !activeConversation) return;
        setIsGeneratingTasks(true);
        setError(null);
        try {
            let itemToProcess: NexusItem | null = null;
            for (const zone of activeConversation.zones) {
                const found = zone.items.find(i => i.id === itemId);
                if (found) {
                    itemToProcess = found;
                    break;
                }
            }
            
            if (!itemToProcess) {
                throw new Error("Could not find the specified item.");
            }
    
            const newTasks = await generateTasks(itemToProcess.content);
    
            if (newTasks.length > 0) {
                const createdTasks = newTasks.map(taskData => ({
                    id: `task-${Date.now()}-${Math.random()}`,
                    content: taskData.content,
                    priority: taskData.priority,
                    isCompleted: false,
                }));
                const updatedTasks = [...activeConversation.tasks, ...createdTasks];
                updateConversation(activeConversationId, { tasks: updatedTasks });
            }
    
        } catch (e: any) {
            console.error("Failed to generate tasks from item:", e);
            setError(e.message || "Failed to generate tasks. Please try again.");
        } finally {
            setIsGeneratingTasks(false);
        }
    };

  // --- Data Portability Handlers ---
  const handleExportData = () => {
    const dataToExport = {
        version: 2, // Bump version for Zone structure
        exportedAt: new Date().toISOString(),
        data: {
            conversations,
            personas
        }
    };
    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `creAItiv_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.confirm("Are you sure you want to import this file? This will overwrite all of your current projects and personas.")) {
        event.target.value = ''; // Reset file input
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const result = e.target?.result;
            if (typeof result !== 'string') throw new Error("File could not be read.");
            
            const importedData = JSON.parse(result);
            if (!importedData.data || !Array.isArray(importedData.data.conversations) || !Array.isArray(importedData.data.personas)) {
                throw new Error("Invalid file format.");
            }
            
            setPersonas(importedData.data.personas);
            setConversations(importedData.data.conversations);

            // Reset active IDs to valid ones from the imported data
            const newActivePersonaId = importedData.data.personas[0]?.id || null;
            const newActiveConversationId = importedData.data.conversations[0]?.id || null;
            setActivePersonaId(newActivePersonaId);
            setActiveConversationId(newActiveConversationId);

            alert("Import successful!");
        } catch (err: any) {
            console.error("Import failed:", err);
            alert(`Import failed: ${err.message}`);
        } finally {
            event.target.value = ''; // Reset file input
        }
    };
    reader.readAsText(file);
  };


  const aggregatedCanvasContent = useMemo(() => {
    if (!activeConversation) return '';
    return activeConversation.zones
        .flatMap(zone => [`# ${zone.title}`, ...zone.items.map(item => `## ${item.title}\n\n${item.content}`)])
        .join('\n\n---\n\n');
  }, [activeConversation]);

  const value: AppContextType = {
    conversations,
    activeConversation,
    activeConversationId,
    isLoading,
    isMerging,
    isGeneratingTasks,
    error,
    isPublishView,
    setIsPublishView,
    aggregatedCanvasContent,
    selectedNexusItemIds,
    setSelectedNexusItemIds,
    stagedNexusContext,
    setStagedNexusContext,
    focusedItemId,
    setFocusedItemId,
    cognitiveMode,
    setCognitiveMode,
    personas,
    activePersonaId,
    setActivePersonaId,
    handleSendMessage,
    handleNewChat,
    setActiveConversationId,
    handleDeleteChat,
    handleRenameConversation,
    handleSetMode,
    handleAddToNexus,
    handleCreateNexusItem,
    handleUpdateNexusItem,
    handleDeleteNexusItem,
    handleNexusAction,
    handleNexusItemAction,
    handleSendItemAsPrompt,
    handleMergeItems,
    handleStageItemForReply,
    updateConversation,
    handleCreateZone,
    handleUpdateZone,
    handleDeleteZone,
    handleReorderZones,
    handleReorderItems,
    handleCreatePersona,
    handleUpdatePersona,
    handleDeletePersona,
    handleCreateTask,
    handleUpdateTask,
    handleDeleteTask,
    handleReorderTasks,
    handleGenerateTasksFromItem,
    handleExportData,
    handleImportData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
