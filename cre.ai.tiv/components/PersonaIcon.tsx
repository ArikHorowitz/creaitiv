import React from 'react';
import type { PersonaIcon as PersonaIconType, PersonaColor } from '../types';
import { BotIcon, AcademicCapIcon, BeakerIcon, CpuChipIcon, PaintBrushIcon, BriefcaseIcon, LightbulbIcon, GlobeAltIcon } from './Icons';

interface PersonaIconProps {
  icon: PersonaIconType;
  color: PersonaColor;
  size?: 'sm' | 'md' | 'lg';
  noBg?: boolean;
}

const ICONS: Record<PersonaIconType, React.FC<{ className?: string }>> = {
  'bot': BotIcon,
  'academic-cap': AcademicCapIcon,
  'beaker': BeakerIcon,
  'cpu-chip': CpuChipIcon,
  'paint-brush': PaintBrushIcon,
  'briefcase': BriefcaseIcon,
  'lightbulb': LightbulbIcon,
  'globe-alt': GlobeAltIcon,
};

const SIZES = {
  sm: { container: 'w-7 h-7', icon: 'w-4 h-4' },
  md: { container: 'w-9 h-9', icon: 'w-5 h-5' },
  lg: { container: 'w-12 h-12', icon: 'w-7 h-7' },
};

const COLORS: Record<PersonaColor, { bg: string, text: string }> = {
  cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400' },
  emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
  amber: { bg: 'bg-amber-500/20', text: 'text-amber-400' },
  rose: { bg: 'bg-rose-500/20', text: 'text-rose-400' },
  indigo: { bg: 'bg-indigo-500/20', text: 'text-indigo-400' },
  violet: { bg: 'bg-violet-500/20', text: 'text-violet-400' },
  teal: { bg: 'bg-teal-500/20', text: 'text-teal-400' },
  fuchsia: { bg: 'bg-fuchsia-500/20', text: 'text-fuchsia-400' },
};


export const PersonaIcon: React.FC<PersonaIconProps> = ({ icon, color, size = 'md', noBg = false }) => {
  const IconComponent = ICONS[icon] || BotIcon;
  const sizeClasses = SIZES[size];
  const colorClasses = COLORS[color];

  const bgClass = noBg ? '' : `${colorClasses.bg}`;
  
  return (
    <div className={`flex-shrink-0 rounded-full flex items-center justify-center border border-slate-700 ${sizeClasses.container} ${bgClass}`}>
      <IconComponent className={`${sizeClasses.icon} ${colorClasses.text}`} />
    </div>
  );
};