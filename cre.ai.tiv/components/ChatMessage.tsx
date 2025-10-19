import React, { useState, useContext } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Message, AppContextType } from '../types';
import { AppContext } from '../context/AppContext';
import { ClipboardIcon, PlusIcon, GlobeAltIcon } from './Icons';
import CodeBlock from './CodeBlock';
import { PersonaIcon } from './PersonaIcon';

interface ChatMessageProps {
  message: Message;
  onAddToNexus: (content: string, type: 'text' | 'code') => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onAddToNexus }) => {
  const { personas } = useContext(AppContext) as AppContextType;
  const { role, parts, images, groundingChunks, personaId } = message;
  const [copied, setCopied] = useState(false);
  const isUser = role === 'user';
  const text = parts[0]?.text || '';
  const isCode = text.includes('```');

  const persona = !isUser ? personas.find(p => p.id === personaId) : undefined;

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const markdownComponents = {
    code: ({node, inline, className, children, ...props}: any) => {
      return (
        <CodeBlock inline={inline} className={className}>
          {children}
        </CodeBlock>
      )
    },
    h1: ({node, ...props}: any) => <h1 className="text-2xl font-bold my-4" {...props} />,
    h2: ({node, ...props}: any) => <h2 className="text-xl font-bold my-3" {...props} />,
    h3: ({node, ...props}: any) => <h3 className="text-lg font-bold my-2" {...props} />,
    ul: ({node, ...props}: any) => <ul className="list-disc list-inside my-2 pl-4" {...props} />,
    ol: ({node, ...props}: any) => <ol className="list-decimal list-inside my-2 pl-4" {...props} />,
    li: ({node, ...props}: any) => <li className="mb-1" {...props} />,
    p: ({node, ...props}: any) => <p className="mb-2 last:mb-0" {...props} />,
    a: ({node, ...props}: any) => <a className="text-emerald-400 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
    blockquote: ({node, ...props}: any) => <blockquote className="border-l-4 border-slate-600 pl-4 italic text-slate-400 my-2" {...props} />,
  };

  const personaColorMap: { [key: string]: { shadow: string } } = {
    cyan: { shadow: 'shadow-cyan-500/20' },
    emerald: { shadow: 'shadow-emerald-500/20' },
    amber: { shadow: 'shadow-amber-500/20' },
    rose: { shadow: 'shadow-rose-500/20' },
    indigo: { shadow: 'shadow-indigo-500/20' },
    violet: { shadow: 'shadow-violet-500/20' },
    teal: { shadow: 'shadow-teal-500/20' },
    fuchsia: { shadow: 'shadow-fuchsia-500/20' },
  };
  const shadowClass = persona ? personaColorMap[persona.color]?.shadow || 'shadow-cyan-500/20' : 'shadow-cyan-500/20';

  return (
    <div className={`group flex items-start gap-3 my-5 relative ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="w-7 h-7 flex-shrink-0">
          <PersonaIcon
            icon={persona?.icon || 'bot'}
            color={persona?.color || 'cyan'}
            size="sm"
          />
        </div>
      )}
      <div
        className={`relative max-w-2xl px-4 py-3 rounded-lg ${
          isUser
            ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-md shadow-black/30'
            : `bg-slate-800 shadow-[0_0_20px] ${shadowClass}`
        }`}
      >
        <div className="prose prose-invert prose-sm max-w-none text-slate-300">
          {images && images.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
                <img
                  src={`data:${images[0].mimeType};base64,${images[0].data}`}
                  alt="Generated content"
                  className="max-w-xs max-h-48 w-auto rounded-md border border-slate-600"
                />
            </div>
          )}
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {text}
          </ReactMarkdown>
        </div>
        {groundingChunks && groundingChunks.length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-slate-700/50">
            <h4 className="text-xs font-semibold text-slate-400 mb-2">Sources:</h4>
            <ul className="text-xs space-y-1.5">
              {groundingChunks.map((chunk, index) => (
                <li key={index} className="flex items-start gap-2 group/link">
                   <GlobeAltIcon className="w-3.5 h-3.5 text-slate-500 group-hover/link:text-emerald-400 flex-shrink-0 mt-0.5 transition-colors" />
                   <a 
                     href={chunk.web?.uri} 
                     target="_blank" 
                     rel="noopener noreferrer" 
                     className="text-emerald-500 hover:underline truncate block"
                     title={chunk.web?.title}
                    >
                      {chunk.web?.title}
                    </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

       {!isUser && text && (
            <div className="absolute bottom-1 left-12 flex items-center gap-2 opacity-30 group-hover:opacity-100 group-hover:-translate-y-2 transition-all duration-300">
                <button
                    onClick={handleCopy}
                    title={copied ? "Copied!" : "Copy"}
                    className="w-6 h-6 bg-slate-900/50 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 hover:bg-indigo-500/50 hover:text-white transition-all shadow-[0_0_8px_rgba(99,102,241,0.2)] hover:shadow-[0_0_12px_rgba(99,102,241,0.4)]"
                >
                    <ClipboardIcon className="w-3.5 h-3.5" />
                </button>
                <button
                    onClick={() => onAddToNexus(text, isCode ? 'code' : 'text')}
                    title="Add to Canvas"
                    className="w-6 h-6 bg-slate-900/50 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 hover:bg-indigo-500/50 hover:text-white transition-all shadow-[0_0_8px_rgba(99,102,241,0.2)] hover:shadow-[0_0_12px_rgba(99,102,241,0.4)]"
                >
                    <PlusIcon className="w-3.5 h-3.5" />
                </button>
            </div>
        )}
    </div>
  );
};

export default ChatMessage;