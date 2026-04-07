'use client';

import { useState } from 'react';
import Editor from './components/Editor';
import Chat from './components/Chat';
import Terminal from './components/Terminal';
import Sidebar from './components/Sidebar';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'editor' | 'chat' | 'terminal'>('editor');
  const [code, setCode] = useState('// Welcome to NeuroCode AI\n// Start coding here...\n');
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [terminalOutput, setTerminalOutput] = useState<string>('');

  return (
    <div className="flex h-screen bg-neuro-dark">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-700 px-6 py-4">
          <h1 className="text-2xl font-bold text-neuro-blue">NeuroCode AI</h1>
          <p className="text-sm text-slate-400">Multi-Agent AI Coding Assistant</p>
        </header>

        {/* Tabs */}
        <div className="flex border-b border-slate-700 bg-slate-800">
          <button
            onClick={() => setActiveTab('editor')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'editor'
                ? 'border-b-2 border-neuro-blue text-neuro-blue'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Editor
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'chat'
                ? 'border-b-2 border-neuro-blue text-neuro-blue'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab('terminal')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'terminal'
                ? 'border-b-2 border-neuro-blue text-neuro-blue'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Terminal
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'editor' && <Editor code={code} setCode={setCode} />}
          {activeTab === 'chat' && <Chat messages={messages} setMessages={setMessages} />}
          {activeTab === 'terminal' && <Terminal output={terminalOutput} setOutput={setTerminalOutput} />}
        </div>
      </div>
    </div>
  );
}

