import React, { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (newValue: string) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ value, onChange }) => {
  const [lineNumbers, setLineNumbers] = useState('1');
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const lines = value.split('\n').length;
    const numbers = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
    setLineNumbers(numbers);
  }, [value]);

  const handleScroll = () => {
    if (lineNumbersRef.current && textareaRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };
  
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Basic tab support
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newValue = `${value.substring(0, start)}\t${value.substring(end)}`;
      onChange(newValue);
      
      // Move cursor after tab
      setTimeout(() => {
        if(textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 1;
        }
      }, 0);
    }
  }

  return (
    <div className="flex bg-[#252526] rounded-md border border-slate-700 overflow-hidden min-h-[200px] font-mono text-sm">
      <div 
        ref={lineNumbersRef}
        className="code-editor-gutter p-3 text-right text-slate-500 bg-[#2d2d2d] overflow-y-hidden"
      >
        {lineNumbers}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        spellCheck="false"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        className="code-editor-textarea flex-1 p-3 bg-transparent text-slate-200 resize-none focus:outline-none leading-relaxed tracking-wide"
      />
    </div>
  );
};

export default CodeEditor;