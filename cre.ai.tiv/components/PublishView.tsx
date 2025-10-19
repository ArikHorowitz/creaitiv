import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import { PencilIcon } from './Icons';
import CodeBlock from './CodeBlock';

interface PublishViewProps {
  content: string;
  projectName: string;
  onBackToEditor: () => void;
}

const PublishView: React.FC<PublishViewProps> = ({ content, projectName, onBackToEditor }) => {
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [jsConsoleOutput, setJsConsoleOutput] = useState<string[]>([]);
  const pdfContentRef = useRef<HTMLDivElement>(null);

  const markdownComponents = {
    code: ({node, inline, className, children, ...props}: any) => (
      <CodeBlock inline={inline} className={className}>{children}</CodeBlock>
    ),
  };

  const handleDownloadMd = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, '_') || 'workspace'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    if (!pdfContentRef.current) return;
    setIsExportingPdf(true);
    try {
      const canvas = await html2canvas(pdfContentRef.current, {
        scale: 2,
        backgroundColor: '#0f172a' // slate-900
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${projectName.replace(/\s+/g, '_') || 'workspace'}.pdf`);
    } catch (error) {
        console.error("Failed to export PDF:", error);
        alert("An error occurred while exporting the PDF.");
    } finally {
        setIsExportingPdf(false);
    }
  };

  const handleRunJs = () => {
    setJsConsoleOutput([]);
    const logs: string[] = [];
    
    // Simple console override to capture logs
    const customConsole = {
      log: (...args: any[]) => {
        logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' '));
      },
      error: (...args: any[]) => {
        logs.push(`ERROR: ${args.map(arg => String(arg)).join(' ')}`);
      },
    };

    try {
      // Use a Function constructor for a slightly safer sandboxed execution than direct eval
      const sandboxedRun = new Function('console', content);
      sandboxedRun(customConsole);
    } catch (error: any) {
      customConsole.error(error.message);
    }

    setJsConsoleOutput(logs);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/80">
      <header className="p-4 bg-slate-800/70 backdrop-blur-lg border-b border-slate-700 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-300">Publish View</h2>
        <button
            onClick={onBackToEditor}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors"
        >
            <PencilIcon className="w-4 h-4" />
            Back to Editor
        </button>
      </header>

      <div className="flex-1 flex flex-col p-4 gap-4 min-h-0">
        <div className="flex-shrink-0 bg-slate-800 rounded-lg p-4 space-y-4 border border-slate-700/50">
            <h3 className="font-bold text-white">Export Options</h3>
            <div className="flex flex-wrap items-center gap-3">
                <button onClick={handleDownloadMd} className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors">Download as Markdown</button>
                <button onClick={handleExportPdf} disabled={isExportingPdf} className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-md hover:bg-emerald-500 disabled:bg-slate-600 transition-colors">
                    {isExportingPdf ? 'Exporting...' : 'Export as PDF'}
                </button>
            </div>
            <div className="pt-4 border-t border-slate-700">
                <h3 className="font-bold text-white">Code Runner</h3>
                <p className="text-xs text-slate-400 mt-1 mb-3">Execute the content of the workspace as JavaScript. Note: This is a simple sandbox for prototyping and has security limitations.</p>
                <button onClick={handleRunJs} className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 rounded-md hover:bg-cyan-500 transition-colors">Run Code</button>
            </div>
             {jsConsoleOutput.length > 0 && (
                <div className="mt-3 bg-slate-900 rounded-lg p-3 max-h-48 overflow-y-auto">
                    <h4 className="text-xs font-semibold text-slate-400 mb-2">Console Output:</h4>
                    <pre className="text-xs text-slate-300 whitespace-pre-wrap">
                        {jsConsoleOutput.join('\n')}
                    </pre>
                </div>
            )}
        </div>

        <div className="flex-1 border border-slate-700 rounded-lg p-4 overflow-y-auto bg-slate-800">
            <h3 className="text-sm font-bold text-slate-400 mb-2">Preview</h3>
            <div className="prose prose-invert prose-sm max-w-none">
                 <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{content}</ReactMarkdown>
            </div>
        </div>
      </div>
       {/* Hidden div for accurate PDF rendering */}
      <div className="absolute -left-[9999px] top-0 p-8 bg-slate-900 text-white" style={{ width: '800px' }}>
          <div ref={pdfContentRef} className="prose prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{content}</ReactMarkdown>
          </div>
      </div>
    </div>
  );
};

export default PublishView;