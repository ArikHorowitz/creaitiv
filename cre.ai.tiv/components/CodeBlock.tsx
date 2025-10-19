
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyIcon, CheckIcon } from './Icons';

interface CodeBlockProps {
  inline?: boolean;
  className?: string;
  children: React.ReactNode;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ inline, className, children }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const lang = match ? match[1] : 'text';
  const code = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (inline) {
    return <code className="bg-slate-700 text-emerald-400 px-1.5 py-0.5 rounded-md font-mono text-sm">{children}</code>;
  }
  
  if (!match) {
    return <code className={className}>{children}</code>;
  }

  return (
    <div className="relative my-4 rounded-lg bg-[#2d2d2d]">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 rounded-t-lg">
        <span className="text-xs font-sans font-semibold tracking-wider text-slate-400">{lang.toUpperCase()}</span>
        <div className="relative group">
            <button 
                onClick={handleCopy} 
                className="p-1.5 text-slate-400 rounded-md hover:bg-slate-700 hover:text-white transition-colors"
            >
                {copied ? (
                    <CheckIcon className="w-4 h-4" />
                ) : (
                    <CopyIcon className="w-4 h-4" />
                )}
            </button>
            <span className="absolute top-1/2 -translate-y-1/2 right-full mr-2 px-2 py-1 bg-slate-900/80 backdrop-blur-sm text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                {copied ? 'Copied!' : 'Copy'}
            </span>
        </div>
      </div>
      <SyntaxHighlighter
        style={atomDark}
        language={lang}
        PreTag="div"
        customStyle={{ margin: 0, padding: '1rem', background: 'transparent' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;