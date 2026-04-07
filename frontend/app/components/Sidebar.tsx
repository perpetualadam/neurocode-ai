'use client';

import { useState } from 'react';

export default function Sidebar() {
  const [expanded, setExpanded] = useState(true);

  const menuItems = [
    { icon: '📁', label: 'Files', id: 'files' },
    { icon: '🔍', label: 'Search', id: 'search' },
    { icon: '⚙️', label: 'Settings', id: 'settings' },
    { icon: '📚', label: 'Docs', id: 'docs' },
  ];

  return (
    <div
      className={`bg-slate-900 border-r border-slate-700 transition-all duration-300 ${
        expanded ? 'w-64' : 'w-20'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        {expanded && <h2 className="font-bold text-neuro-purple">NeuroCode</h2>}
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-slate-400 hover:text-white transition"
        >
          {expanded ? '◀' : '▶'}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className="w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-800 transition text-slate-300 hover:text-white"
          >
            <span className="text-xl">{item.icon}</span>
            {expanded && <span className="text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Recent Files */}
      {expanded && (
        <div className="p-4 border-t border-slate-700">
          <h3 className="text-xs font-semibold text-slate-400 mb-2">RECENT</h3>
          <div className="space-y-1 text-xs text-slate-400">
            <p className="hover:text-white cursor-pointer">index.ts</p>
            <p className="hover:text-white cursor-pointer">types.ts</p>
            <p className="hover:text-white cursor-pointer">utils.ts</p>
          </div>
        </div>
      )}
    </div>
  );
}

