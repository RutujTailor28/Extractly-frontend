"use client";

import React, { useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { X, Command } from 'lucide-react';

export const KeyboardShortcutsModal: React.FC = () => {
  const { isShortcutsOpen, setShortcutsOpen } = useAppStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        setShortcutsOpen(!isShortcutsOpen);
      } else if (e.key === 'Escape' && isShortcutsOpen) {
        setShortcutsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isShortcutsOpen, setShortcutsOpen]);

  if (!isShortcutsOpen) return null;

  const shortcutGroups = [
    {
      title: 'Review Workspace',
      shortcuts: [
        { keys: ['Tab'], description: 'Focus next field in review form' },
        { keys: ['Shift', 'Tab'], description: 'Focus previous field' },
        { keys: ['Ctrl / ⌘', 'Enter'], description: 'Approve current document' },
        { keys: ['Ctrl / ⌘', 'J'], description: 'Jump to next problematic field' },
        { keys: ['Ctrl / ⌘', 'K'], description: 'Jump to previous problem' },
        { keys: ['Z'], description: 'Reset zoom to fit width' },
        { keys: ['+', '−'], description: 'Zoom document in / out' }
      ]
    },
    {
      title: 'Navigation & Global',
      shortcuts: [
        { keys: ['⌘ / Ctrl', 'K'], description: 'Open global quick search' },
        { keys: ['?'], description: 'Toggle keyboard shortcuts reference' },
        { keys: ['U'], description: 'Open upload document modal' },
        { keys: ['Esc'], description: 'Close modals / active overlays' }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAF8] border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-900">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#0D7A53] flex items-center justify-center">
              <Command className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold">
              Keyboard Shortcuts
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShortcutsOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {shortcutGroups.map((group) => (
            <div key={group.title} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <h4 className="text-xs font-bold text-slate-700 border-b border-slate-200/60 pb-1.5">
                {group.title}
              </h4>
              <div className="space-y-1.5">
                {group.shortcuts.map((sc, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1">
                    <span className="text-slate-600 font-medium">{sc.description}</span>
                    <div className="flex items-center gap-1.5">
                      {sc.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-2 py-0.5 font-mono text-[11px] font-semibold bg-white text-slate-700 rounded-lg border border-slate-200 shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 bg-[#F8FAF8] border-t border-slate-100 text-center text-xs text-slate-500">
          Press <kbd className="font-mono text-xs bg-white text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 shadow-2xs">Esc</kbd> anytime to dismiss
        </div>
      </div>
    </div>
  );
};
