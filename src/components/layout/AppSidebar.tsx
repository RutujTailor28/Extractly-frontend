"use client";

import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Building2,
  BarChart3,
  Code2,
  Settings,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Sun,
  Moon,
  ReceiptText,
  Check
} from 'lucide-react';

export const AppSidebar: React.FC = () => {
  const {
    currentPath,
    navigate,
    sidebarCollapsed,
    toggleSidebar,
    isDarkMode,
    toggleDarkMode,
    documents
  } = useAppStore();

  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState('Acme Global Finance');

  const needsReviewCount = documents.filter((d) => d.status === 'needs_review').length;

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Documents', path: '/documents', icon: FileText, badge: documents.length },
    {
      label: 'Review Queue',
      path: '/review',
      icon: CheckSquare,
      badge: needsReviewCount > 0 ? needsReviewCount : undefined,
      badgeAttention: needsReviewCount > 0
    },
    { label: 'Vendors', path: '/vendors', icon: Building2 },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'API & Keys', path: '/api', icon: Code2 },
    { label: 'Settings', path: '/settings', icon: Settings }
  ];

  const workspaces = [
    { name: 'Acme Global Finance', role: 'Enterprise Production', current: true },
    { name: 'Acme US Operations', role: 'Business Tier', current: false },
    { name: 'Staging Sandbox', role: 'Test Environment', current: false }
  ];

  return (
    <aside
      className={`shrink-0 z-30 flex flex-col bg-[#F8FAF8] border-r border-[#E2E8F0] transition-all duration-200 select-none ${
        sidebarCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#E8ECE8]">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-[#0D7A53] text-white flex items-center justify-center shadow-xs shrink-0">
              <ReceiptText className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold tracking-tight text-slate-900 truncate">
                Extractly
              </span>
              <span className="text-[11px] text-slate-500 truncate -mt-0.5 font-medium">
                Invoice & OCR SaaS
              </span>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 mx-auto rounded-xl bg-[#0D7A53] text-white flex items-center justify-center shadow-xs">
            <ReceiptText className="w-4 h-4 stroke-[2.2]" />
          </div>
        )}

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-colors cursor-pointer ${
            sidebarCollapsed ? 'hidden' : 'block'
          }`}
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Workspace Switcher */}
      {!sidebarCollapsed && (
        <div className="px-3 pt-3 pb-1 relative">
          <button
            type="button"
            onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50/80 text-xs font-medium text-slate-700 transition-all cursor-pointer shadow-2xs"
          >
            <div className="flex items-center gap-2 truncate">
              <span className="w-2 h-2 rounded-full bg-[#0D7A53] shrink-0" />
              <span className="truncate">{activeWorkspace}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {workspaceMenuOpen && (
            <div className="absolute top-12 left-3 right-3 z-40 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 px-2 py-1">
                Active Organization
              </div>
              {workspaces.map((w) => (
                <button
                  key={w.name}
                  type="button"
                  onClick={() => {
                    setActiveWorkspace(w.name);
                    setWorkspaceMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-50 text-left cursor-pointer transition-colors"
                >
                  <div>
                    <div className="font-medium text-slate-800 text-xs">{w.name}</div>
                    <div className="text-[10px] text-slate-400">{w.role}</div>
                  </div>
                  {activeWorkspace === w.name && (
                    <Check className="w-3.5 h-3.5 text-[#0D7A53]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentPath === item.path ||
            (item.path !== '/dashboard' && currentPath.startsWith(item.path));

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              title={sidebarCollapsed ? item.label : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0D7A53] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
              } ${sidebarCollapsed ? 'justify-center px-0 py-2.5' : ''}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-slate-500'
                }`}
              />

              {!sidebarCollapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!sidebarCollapsed && item.badge !== undefined && (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    item.badgeAttention
                      ? isActive
                        ? 'bg-amber-300 text-amber-950'
                        : 'bg-amber-100 text-amber-800'
                      : isActive
                      ? 'bg-[#0A6544] text-white'
                      : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-3 border-t border-[#E8ECE8]">
        <div
          className={`flex items-center ${
            sidebarCollapsed ? 'flex-col gap-2' : 'justify-between'
          }`}
        >
          {/* User info */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-medium text-xs shrink-0 overflow-hidden border border-slate-300">
              <span className="font-semibold text-xs text-[#0D7A53]">AM</span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0 leading-tight">
                <span className="text-xs font-semibold text-slate-800 truncate">
                  Alex Morgan
                </span>
                <span className="text-[11px] text-slate-500 truncate">
                  Finance Lead
                </span>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleDarkMode}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-colors cursor-pointer"
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {sidebarCollapsed && (
              <button
                type="button"
                onClick={toggleSidebar}
                title="Expand sidebar"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-colors cursor-pointer"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
