'use client';

import { useState } from 'react';
import axios from 'axios';

interface TerminalProps {
  output: string;
  setOutput: (output: string) => void;
}

export default function Terminal({ output, setOutput }: TerminalProps) {
  const [command, setCommand] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRunCommand = async () => {
    if (!command.trim()) return;

    setLoading(true);
    const newOutput = output + `\n$ ${command}\n`;
    setOutput(newOutput);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/run-command`,
        { command }
      );

      const result = response.data.stdout || response.data.stderr || 'Command executed';
      setOutput(newOutput + result + '\n');
    } catch (error) {
      setOutput(newOutput + 'Error executing command\n');
    } finally {
      setCommand('');
      setLoading(false);
    }
  };

  const handleClear = () => {
    setOutput('');
  };

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Terminal Output */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm text-green-400 bg-black">
        <pre>{output || '> Ready for commands...'}</pre>
      </div>

      {/* Command Input */}
      <div className="border-t border-slate-700 p-4 bg-slate-900">
        <div className="flex gap-2 mb-2">
          <button
            onClick={handleClear}
            className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded text-sm"
          >
            Clear
          </button>
        </div>
        <div className="flex gap-2">
          <span className="text-green-400 font-mono">$</span>
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleRunCommand()}
            placeholder="Enter command..."
            className="flex-1 bg-slate-800 text-white px-3 py-1 rounded border border-slate-600 focus:outline-none focus:border-green-400 font-mono text-sm"
            disabled={loading}
          />
          <button
            onClick={handleRunCommand}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 disabled:bg-slate-600 text-white px-4 py-1 rounded font-medium transition text-sm"
          >
            Run
          </button>
        </div>
      </div>
    </div>
  );
}

