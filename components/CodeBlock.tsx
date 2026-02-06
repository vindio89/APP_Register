
import React from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'tsx', title }) => {
  return (
    <div className="rounded-lg overflow-hidden border border-slate-700 bg-slate-950 my-4 shadow-xl">
      {title && (
        <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
          <span className="text-xs font-mono text-slate-400">{title}</span>
          <span className="text-xs font-mono text-blue-400 uppercase">{language}</span>
        </div>
      )}
      <pre className="p-4 overflow-x-auto text-sm leading-relaxed">
        <code className="code-font text-slate-300">
          {code}
        </code>
      </pre>
    </div>
  );
};

export default CodeBlock;
