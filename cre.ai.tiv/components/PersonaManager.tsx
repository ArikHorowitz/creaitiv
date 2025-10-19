import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import type { AppContextType, Persona, PersonaIcon as PersonaIconType, PersonaColor } from '../types';
import { PERSONA_ICONS, PERSONA_COLORS } from '../types';
import { PlusIcon, TrashIcon } from './Icons';
import { PersonaIcon } from './PersonaIcon';


const PersonaManager: React.FC = () => {
    const { 
        personas, 
        activePersonaId, 
        handleCreatePersona,
        handleUpdatePersona,
        handleDeletePersona,
    } = useContext(AppContext) as AppContextType;

    const [editingPersona, setEditingPersona] = useState<Persona | null>(null);

    useEffect(() => {
        // If the active persona is deleted, reset the editing state
        if (editingPersona && !personas.find(p => p.id === editingPersona.id)) {
            setEditingPersona(null);
        }
    }, [personas, editingPersona]);

    const handleEdit = (persona: Persona) => {
        setEditingPersona({ ...persona });
    };

    const handleCancel = () => {
        setEditingPersona(null);
    };

    const handleSave = () => {
        if (editingPersona) {
            handleUpdatePersona(editingPersona.id, editingPersona);
            setEditingPersona(null);
        }
    };
    
    const handleFieldChange = (field: keyof Persona, value: string | PersonaIconType | PersonaColor) => {
        if(editingPersona) {
            setEditingPersona(prev => prev ? { ...prev, [field]: value } : null);
        }
    };

    if (editingPersona) {
        return (
            <div className="flex flex-col h-full p-4 space-y-4 overflow-y-auto">
                <h3 className="text-sm font-bold text-white">Editing Persona</h3>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-semibold text-slate-400">Name</label>
                        <input
                            type="text"
                            value={editingPersona.name}
                            onChange={(e) => handleFieldChange('name', e.target.value)}
                            className="w-full mt-1 bg-slate-700 text-white rounded-md p-2 text-sm border border-slate-600 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-400">Icon & Color</label>
                        <div className="grid grid-cols-8 gap-2 mt-2">
                            {PERSONA_ICONS.map(icon => (
                                <button key={icon} onClick={() => handleFieldChange('icon', icon)} className={`rounded-md p-2 transition-colors ${editingPersona.icon === icon ? 'bg-slate-600 ring-2 ring-emerald-400' : 'bg-slate-800 hover:bg-slate-700'}`}>
                                    <PersonaIcon icon={icon} color={editingPersona.color} size="sm" noBg />
                                </button>
                            ))}
                        </div>
                         <div className="flex items-center gap-3 mt-4">
                           {PERSONA_COLORS.map(color => (
                               <button key={color} onClick={() => handleFieldChange('color', color)} className={`h-6 w-6 rounded-full transition-all bg-${color}-500 ${editingPersona.color === color ? 'ring-2 ring-offset-2 ring-offset-slate-900 ring-white' : ''}`} />
                           ))}
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-400">System Instruction</label>
                        <textarea
                            value={editingPersona.systemInstruction}
                             onChange={(e) => handleFieldChange('systemInstruction', e.target.value)}
                            rows={8}
                            className="w-full mt-1 bg-slate-700 text-white rounded-md p-2 text-sm border border-slate-600 focus:ring-1 focus:ring-emerald-500 focus:outline-none resize-none"
                        />
                    </div>
                </div>
                <div className="flex-1"></div>
                <div className="flex items-center justify-end gap-2 flex-shrink-0 pt-4">
                    <button onClick={handleCancel} className="px-3 py-1.5 text-sm font-semibold rounded-md text-slate-300 hover:bg-slate-700">Cancel</button>
                    <button onClick={handleSave} className="px-3 py-1.5 text-sm font-semibold rounded-md text-white bg-emerald-600 hover:bg-emerald-500">Save Changes</button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            <div className="px-4 py-3 flex items-center justify-between">
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Team</h3>
                 <button onClick={handleCreatePersona} className="text-slate-400 hover:text-white">
                    <PlusIcon className="w-5 h-5" />
                 </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 space-y-1">
                {personas.map(persona => {
                    const isActive = persona.id === activePersonaId;
                    return (
                        <div
                            key={persona.id}
                            onClick={() => handleEdit(persona)}
                            className={`group flex items-center justify-between p-2 text-sm rounded-md cursor-pointer transition-colors ${
                                isActive
                                ? 'bg-slate-700 text-white'
                                : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                            }`}
                        >
                            <div className="flex items-center gap-3 truncate">
                                <PersonaIcon icon={persona.icon} color={persona.color} size="sm" />
                                <span className="truncate">{persona.name}</span>
                            </div>
                            <div className="flex items-center">
                                <div className={`w-1.5 h-1.5 rounded-full mr-2 transition-all ${isActive ? `bg-${persona.color}-500 shadow-[0_0_6px_theme(colors.${persona.color}.500)]` : 'opacity-0'}`} />
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (window.confirm(`Are you sure you want to delete "${persona.name}"?`)) {
                                                handleDeletePersona(persona.id);
                                            }
                                        }}
                                        className="text-slate-500 hover:text-red-500 p-1"
                                        aria-label={`Delete ${persona.name}`}
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </nav>
        </div>
    );
};

export default PersonaManager;