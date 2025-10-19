import type React from 'react';
import type { GroundingChunk } from '@google/genai';

export type Role = 'user' | 'model';

export interface ImagePart {
  data: string; // base64 encoded string
  mimeType: string;
}

export interface Message {
  role: Role;
  parts: [{ text: string }];
  images?: ImagePart[];
  groundingChunks?: GroundingChunk[];
  personaId?: string; // ID of the persona that generated the model's message
}

export interface ChatState {
  history: Message[];
  title: string;
  mode: 'chat' | 'search' | 'imagine';
  model: string;
  systemInstruction: string;
}

export interface NexusItem {
  id: string;
  type: 'text' | 'code' | 'user';
  title: string;
  content: string;
}

// --- New Canvas Zone Types ---
export interface Zone {
  id: string;
  title: string;
  isCollapsed: boolean;
  items: NexusItem[];
}


// --- New Task Management Types ---
export interface Task {
  id: string;
  content: string;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
  assignedPersonaId?: string;
}

export interface Conversation {
  id: string;
  title: string;
  chatHistory: Message[];
  zones: Zone[]; // Replaces nexusItems
  tasks: Task[];
  mode: 'chat' | 'search' | 'imagine';
  // Deprecated fields for migration
  nexusItems?: NexusItem[]; 
  chatA?: ChatState;
  chatB?: ChatState;
  workspaceContent?: string;
}

// --- New Persona System Types ---
export const PERSONA_ICONS = ['bot', 'academic-cap', 'beaker', 'cpu-chip', 'paint-brush', 'briefcase', 'lightbulb', 'globe-alt'] as const;
export type PersonaIcon = typeof PERSONA_ICONS[number];

export const PERSONA_COLORS = ['cyan', 'emerald', 'amber', 'rose', 'indigo', 'violet', 'teal', 'fuchsia'] as const;
export type PersonaColor = typeof PERSONA_COLORS[number];

export interface Persona {
  id: string;
  name: string;
  icon: PersonaIcon;
  color: PersonaColor;
  systemInstruction: string;
}

export type CognitiveMode = 'GENERATE' | 'SYNTHESIZE';

// Type for the new React Context
export interface AppContextType {
  conversations: Conversation[];
  activeConversation: Conversation | undefined;
  activeConversationId: string | null;
  isLoading: boolean;
  isMerging: boolean;
  isGeneratingTasks: boolean;
  error: string | null;
  isPublishView: boolean;
  setIsPublishView: React.Dispatch<React.SetStateAction<boolean>>;
  aggregatedCanvasContent: string;
  selectedNexusItemIds: string[];
  setSelectedNexusItemIds: React.Dispatch<React.SetStateAction<string[]>>;
  stagedNexusContext: NexusItem | null;
  setStagedNexusContext: React.Dispatch<React.SetStateAction<NexusItem | null>>;
  focusedItemId: string | null;
  setFocusedItemId: React.Dispatch<React.SetStateAction<string | null>>;
  cognitiveMode: CognitiveMode;
  setCognitiveMode: React.Dispatch<React.SetStateAction<CognitiveMode>>;
  
  // Persona Management
  personas: Persona[];
  activePersonaId: string | null;
  setActivePersonaId: React.Dispatch<React.SetStateAction<string | null>>;
  
  // Handlers
  handleSendMessage: (message: string, images?: ImagePart[]) => Promise<void>;
  handleNewChat: () => void;
  setActiveConversationId: React.Dispatch<React.SetStateAction<string | null>>;
  handleDeleteChat: (id: string) => void;
  handleRenameConversation: (id: string, newTitle: string) => void;
  handleSetMode: (mode: Conversation['mode']) => void;
  handleAddToNexus: (content: string, type: NexusItem['type']) => void;
  handleCreateNexusItem: (type: NexusItem['type']) => void;
  handleUpdateNexusItem: (itemId: string, updates: Partial<NexusItem>) => void;
  handleDeleteNexusItem: (itemId: string) => void;
  handleNexusAction: (action: 'explain' | 'improve' | 'sendAsPrompt', text: string) => void;
  handleNexusItemAction: (action: 'explain' | 'improve' | 'summarize', content: string) => void;
  handleSendItemAsPrompt: (content: string) => void;
  handleMergeItems: () => Promise<void>;
  handleStageItemForReply: (item: NexusItem) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  
  // Zone Handlers
  handleCreateZone: () => void;
  handleUpdateZone: (zoneId: string, updates: Partial<Zone>) => void;
  handleDeleteZone: (zoneId: string) => void;
  handleReorderZones: (reorderedZones: Zone[]) => void;
  handleReorderItems: (args: { sourceZoneId: string; sourceIndex: number; destZoneId: string; destIndex: number; }) => void;

  // Persona Handlers
  handleCreatePersona: () => void;
  handleUpdatePersona: (id: string, updates: Partial<Persona>) => void;
  handleDeletePersona: (id: string) => void;

  // Task Handlers
  handleCreateTask: (content: string, priority?: Task['priority']) => void;
  handleUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  handleDeleteTask: (taskId: string) => void;
  handleReorderTasks: (reorderedTasks: Task[]) => void;
  handleGenerateTasksFromItem: (itemId: string) => Promise<void>;

  // Data Portability Handlers
  handleExportData: () => void;
  handleImportData: (event: React.ChangeEvent<HTMLInputElement>) => void;
}