import React, { useContext, useRef } from 'react';
import { FolderIcon, UserGroupIcon, ClipboardDocumentListIcon, ArrowDownTrayIcon, ArrowUpTrayIcon } from './Icons';
import { CreAItivLogo } from './Logo';
import type { Panel } from './MainLayout';
import { AppContext } from '../context/AppContext';
import type { AppContextType } from '../types';

interface ActivityBarProps {
    activePanel: Panel;
    onPanelToggle: (panel: Panel) => void;
    isPanelVisible: boolean;
}

const ActivityBar: React.FC<ActivityBarProps> = ({ activePanel, onPanelToggle, isPanelVisible }) => {
    const { handleExportData, handleImportData } = useContext(AppContext) as AppContextType;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const navItems: { id: Panel; label: string; icon: React.FC<{className?: string}> }[] = [
        { id: 'projects', label: 'Projects', icon: FolderIcon },
        { id: 'tasks', label: 'Tasks', icon: ClipboardDocumentListIcon },
        { id: 'personas', label: 'Personas', icon: UserGroupIcon },
    ];

    return (
        <div className="w-12 h-full bg-black/30 flex flex-col items-center justify-between py-2 border-r border-white/5">
            <div>
                 <div className="my-2">
                    <CreAItivLogo />
                 </div>
                 <nav className="flex flex-col items-center gap-2 mt-4">
                    {navItems.map(item => {
                        const isActiveAndVisible = item.id === activePanel && isPanelVisible;
                        const buttonClasses = [
                            'w-10 h-10 flex items-center justify-center rounded-lg transition-colors relative',
                            isActiveAndVisible ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                        ].filter(Boolean).join(' ');

                        return (
                            <button
                                key={item.id}
                                onClick={() => onPanelToggle(item.id)}
                                title={item.label}
                                className={buttonClasses}
                            >
                                <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full transition-all ${isActiveAndVisible ? 'bg-indigo-400 shadow-[0_0_8px_theme(colors.indigo.400)]' : 'bg-transparent'}`} />
                                <item.icon className="w-6 h-6" />
                            </button>
                        );
                    })}
                </nav>
            </div>
            <div className="flex flex-col items-center gap-2">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImportData}
                    accept=".json"
                    className="hidden"
                />
                <button
                    onClick={handleImportClick}
                    title="Import Data"
                    className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
                >
                    <ArrowUpTrayIcon className="w-6 h-6" />
                </button>
                 <button
                    onClick={handleExportData}
                    title="Export Data"
                    className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
                >
                    <ArrowDownTrayIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
};

export default ActivityBar;