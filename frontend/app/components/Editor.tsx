'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface EditorProps {
  code: string;
  setCode: (code: string) => void;
}

export default function Editor({ code, setCode }: EditorProps) {
  const [language, setLanguage] = useState('typescript');

  const handleEditorChange = (value: string | undefined) => {
    if (value) setCode(value);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Language Selector */}
      <div className="bg-slate-800 border-b border-slate-700 px-4 py-2 flex gap-2">
        <label className="text-sm text-slate-400">Language:</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-slate-700 text-white px-2 py-1 rounded text-sm"
        >
          <option value="typescript">TypeScript</option>
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="json">JSON</option>
          <option value="markdown">Markdown</option>
        </select>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1">
        <MonacoEditor
          height="100%"
          defaultLanguage={language}
          language={language}
          value={code}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: 'Fira Code, monospace',
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}

