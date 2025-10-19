import React from 'react';
import { BoldIcon, ItalicIcon, StrikethroughIcon, LinkIcon, QuoteIcon, ListBulletIcon, ListOrderedIcon, CodeBracketSquareIcon } from './Icons';

interface MarkdownToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  onContentChange: (newContent: string) => void;
}

const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({ textareaRef, onContentChange }) => {
  
  const applyFormatting = (prefix: string, suffix: string = prefix) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const newText = `${textarea.value.substring(0, start)}${prefix}${selectedText}${suffix}${textarea.value.substring(end)}`;
    
    onContentChange(newText);

    // After state update, focus and set selection
    setTimeout(() => {
      textarea.focus();
      if (selectedText) {
        textarea.setSelectionRange(start + prefix.length, end + prefix.length);
      } else {
        textarea.setSelectionRange(start + prefix.length, start + prefix.length);
      }
    }, 0);
  };
  
  const applyListFormatting = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const value = textarea.value;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const newText = `${value.substring(0, lineStart)}${prefix}${value.substring(lineStart)}`;

    onContentChange(newText);
    
    setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + prefix.length, start + prefix.length);
    }, 0);
  }

  const handleLink = () => {
    const url = prompt("Enter the URL:", "https://");
    if (url) {
      applyFormatting('[', `](${url})`);
    }
  }

  const buttons = [
    { icon: BoldIcon, title: 'Bold', action: () => applyFormatting('**') },
    { icon: ItalicIcon, title: 'Italic', action: () => applyFormatting('*') },
    { icon: StrikethroughIcon, title: 'Strikethrough', action: () => applyFormatting('~~') },
    { icon: LinkIcon, title: 'Link', action: handleLink },
    { type: 'divider' },
    { icon: QuoteIcon, title: 'Blockquote', action: () => applyListFormatting('> ') },
    { icon: ListBulletIcon, title: 'Bulleted List', action: () => applyListFormatting('- ') },
    { icon: ListOrderedIcon, title: 'Numbered List', action: () => applyListFormatting('1. ') },
    { type: 'divider' },
    { icon: CodeBracketSquareIcon, title: 'Code Block', action: () => applyFormatting('\n```\n', '\n```\n') },
  ];

  return (
    <div className="absolute bottom-full mb-2 z-10 bg-slate-900/80 backdrop-blur-sm border border-slate-700/60 shadow-xl rounded-md p-1 flex items-center gap-0.5 animate-slide-in-up">
      {buttons.map((btn, index) => {
        if (btn.type === 'divider') {
          return <div key={index} className="w-px h-5 bg-slate-700 mx-1"></div>;
        }
        const Icon = btn.icon;
        return (
          <button
            key={index}
            onClick={btn.action}
            title={btn.title}
            className="p-1.5 text-slate-400 rounded-md hover:bg-slate-700 hover:text-white transition-colors"
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}
    </div>
  );
};

export default MarkdownToolbar;