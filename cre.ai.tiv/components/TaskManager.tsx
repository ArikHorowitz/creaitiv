import React, { useState, useContext, useMemo, DragEvent } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType, Task, Persona, PersonaColor } from '../types';
import { PlusIcon, TrashIcon, GripVerticalIcon } from './Icons';
import { PersonaIcon } from './PersonaIcon';

const PRIORITY_MAP: { [key in Task['priority']]: { label: string, color: string } } = {
    high: { label: 'High', color: 'bg-red-500' },
    medium: { label: 'Medium', color: 'bg-amber-500' },
    low: { label: 'Low', color: 'bg-emerald-500' },
};

const TaskManager: React.FC = () => {
    const { 
        activeConversation,
        personas,
        handleCreateTask,
        handleUpdateTask,
        handleDeleteTask,
        handleReorderTasks
    } = useContext(AppContext) as AppContextType;

    const [newTaskContent, setNewTaskContent] = useState('');
    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [editedContent, setEditedContent] = useState('');
    const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

    const tasks = useMemo(() => {
        const sortedTasks = [...(activeConversation?.tasks || [])];
        sortedTasks.sort((a, b) => {
            if (a.isCompleted === b.isCompleted) return 0;
            return a.isCompleted ? 1 : -1;
        });
        return sortedTasks;
    }, [activeConversation?.tasks]);

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTaskContent.trim()) {
            handleCreateTask(newTaskContent);
            setNewTaskContent('');
        }
    };

    const startEditing = (task: Task) => {
        setEditingTaskId(task.id);
        setEditedContent(task.content);
    };

    const saveEdit = () => {
        if (editingTaskId) {
            handleUpdateTask(editingTaskId, { content: editedContent });
            setEditingTaskId(null);
            setEditedContent('');
        }
    };
    
    // --- Drag & Drop Handlers ---
    const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
        setDraggedItemId(taskId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>, targetTask: Task) => {
        if (!draggedItemId || draggedItemId === targetTask.id) return;

        const fromIndex = tasks.findIndex(t => t.id === draggedItemId);
        const toIndex = tasks.findIndex(t => t.id === targetTask.id);

        const newTasks = [...tasks];
        const [draggedItem] = newTasks.splice(fromIndex, 1);
        newTasks.splice(toIndex, 0, draggedItem);
        
        handleReorderTasks(newTasks);
        setDraggedItemId(null);
    };


    if (!activeConversation) {
        return <div className="p-4 text-sm text-slate-500">Select a project to see its tasks.</div>
    }

    return (
        <div className="flex flex-col h-full">
            <div className="px-4 py-3 border-b border-slate-800">
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tasks for: <span className="text-cyan-400">{activeConversation.title}</span></h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {tasks.map((task) => (
                     <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, task)}
                        className={`group flex items-center gap-2 p-2 rounded-md transition-all ${task.isCompleted ? 'bg-slate-800/50' : 'bg-slate-800 hover:bg-slate-700/50'} ${draggedItemId === task.id ? 'opacity-30' : ''}`}
                    >
                        <div className="cursor-move text-slate-600 group-hover:text-slate-400"><GripVerticalIcon className="w-5 h-5" /></div>
                        <input
                            type="checkbox"
                            checked={task.isCompleted}
                            onChange={(e) => handleUpdateTask(task.id, { isCompleted: e.target.checked })}
                            className="w-4 h-4 bg-slate-900 border-slate-600 rounded text-cyan-500 focus:ring-cyan-600 focus:ring-offset-slate-800 cursor-pointer flex-shrink-0"
                        />
                         <div className={`px-2 py-0.5 text-xs font-semibold text-white rounded-full ${PRIORITY_MAP[task.priority].color}`}>
                            {PRIORITY_MAP[task.priority].label}
                        </div>

                        <div className="flex-1 text-sm" onDoubleClick={() => startEditing(task)}>
                           {editingTaskId === task.id ? (
                               <input
                                   type="text"
                                   value={editedContent}
                                   onChange={e => setEditedContent(e.target.value)}
                                   onBlur={saveEdit}
                                   onKeyDown={e => e.key === 'Enter' && saveEdit()}
                                   autoFocus
                                   className="w-full bg-slate-600 text-white rounded px-1 py-0.5"
                               />
                           ) : (
                               <span className={task.isCompleted ? 'text-slate-500 line-through' : 'text-slate-300'}>
                                   {task.content}
                               </span>
                           )}
                        </div>

                         <div className="relative group/persona">
                            <button onClick={e => e.stopPropagation()}>
                                {task.assignedPersonaId ? (
                                    <PersonaIcon
                                        icon={personas.find(p => p.id === task.assignedPersonaId)?.icon || 'bot'}
                                        color={personas.find(p => p.id === task.assignedPersonaId)?.color || 'cyan'}
                                        size="sm"
                                    />
                                ) : (
                                    <div className="w-7 h-7 rounded-full border border-dashed border-slate-600 flex items-center justify-center text-slate-600 group-hover:border-slate-400 group-hover:text-slate-400">
                                        <PlusIcon className="w-4 h-4" />
                                    </div>
                                )}
                            </button>
                            <div className="absolute bottom-full right-0 mb-2 w-48 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg shadow-2xl z-20 p-1 opacity-0 group-hover/persona:opacity-100 pointer-events-none group-hover/persona:pointer-events-auto transition-opacity">
                               {personas.map(p => (
                                   <button key={p.id} onClick={() => handleUpdateTask(task.id, { assignedPersonaId: p.id })} className="w-full flex items-center gap-2 p-1.5 text-left text-xs rounded-md hover:bg-slate-700/50">
                                       <PersonaIcon icon={p.icon} color={p.color} size="sm" />
                                       <span>{p.name}</span>
                                   </button>
                               ))}
                               {task.assignedPersonaId && <button onClick={() => handleUpdateTask(task.id, { assignedPersonaId: undefined })} className="w-full text-xs p-1.5 text-slate-400 hover:bg-slate-700/50 rounded-md">Unassign</button>}
                            </div>
                        </div>

                        <button onClick={() => handleDeleteTask(task.id)} className="text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100"><TrashIcon className="w-4 h-4" /></button>
                    </div>
                ))}
            </div>

            <div className="p-4 mt-auto border-t border-slate-800">
                <form onSubmit={handleAddTask} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newTaskContent}
                        onChange={(e) => setNewTaskContent(e.target.value)}
                        placeholder="Add a new task..."
                        className="flex-1 bg-slate-800 text-slate-300 placeholder-slate-500 rounded-md py-1.5 px-3 text-sm border border-slate-700 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button type="submit" className="px-3 py-1.5 text-sm font-semibold rounded-md text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600" disabled={!newTaskContent.trim()}>
                        Add Task
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TaskManager;