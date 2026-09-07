'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppStore } from '../../store/useAppStore';
import {
  FileText,
  Search,
  Bell,
  HelpCircle,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Menu,
  X,
  BarChart3,
  Users,
  Layers,
  Key,
  ShieldCheck,
} from 'lucide-react';

export const Topbar: React.FC = () => {
  const pathname = usePathname();
  const {
    setUploadModalOpen,
    setCommandSearchOpen,
    setShortcutsOpen,
    documents
  } = useAppStore();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const reviewCount = documents.filter((d) => d.status === 'needs_review').length;

  const navTabs = [
    { label: 'Documents', path: '/documents', icon: FileText },
    {
      label: 'Review Queue',
      path: '/review',
      icon: Layers,
      count: reviewCount
    },
    { label: 'Vendors', path: '/vendors', icon: Users },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'API & Keys', path: '/api', icon: Key },
    { label: 'Validation Rules', path: '/settings', icon: ShieldCheck },
  ];

  const unreadAlerts = documents.filter((d) => d.status === 'needs_review');

  const getPageTitle = () => {
    if (!pathname || pathname === '/' || pathname.startsWith('/documents')) return 'Documents';
    if (pathname.startsWith('/review')) return 'Review';
    if (pathname.startsWith('/vendors')) return 'Vendors';
    if (pathname.startsWith('/analytics')) return 'Analytics';
    if (pathname.startsWith('/api')) return 'API';
    if (pathname.startsWith('/settings')) return 'Validation Rules';
    return 'Workspace';
  };

  const isTabActive = (path: string) => {
    if (path === '/documents') {
      return pathname === '/' || pathname === '/documents' || pathname?.startsWith('/documents/');
    }
    if (path === '/review') {
      return pathname === '/review' || pathname?.startsWith('/review/');
    }
    return pathname?.startsWith(path);
  };

  return (
    <header className="h-16 flex-shrink-0 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md sticky top-0 z-30 px-2 sm:px-4 lg:px-5 flex items-center justify-between text-slate-700 shadow-2xs">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="relative md:hidden" ref={mobileMenuRef}>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          {mobileMenuOpen && (
            <div className="absolute left-0 top-11 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Navigation</div>
              </div>
              <div className="space-y-1">
                {navTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = isTabActive(tab.path);

                  return (
                    <Link
                      key={tab.path}
                      href={tab.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#0D7A53] text-white font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </div>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                            isActive ? 'bg-amber-300 text-amber-950' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Link
          href="/documents"
          className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#0D7A53] text-white flex items-center justify-center shadow-xs group-hover:bg-[#0A6544] transition-colors shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm tracking-tight text-slate-900">
                Extractly
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#0D7A53] bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60 hidden sm:inline-block">
                Workspace
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium hidden lg:inline leading-none">
              Invoice & Receipt Processing
            </span>
            <span className="text-[10px] text-slate-500 font-medium sm:hidden leading-none">
              {getPageTitle()}
            </span>
          </div>
        </Link>
      </div>

      <nav className="hidden md:flex items-center bg-[#F1F4F1] p-1 rounded-full border border-slate-200/60 shadow-2xs overflow-x-auto max-w-[min(100%,52rem)]">
        {navTabs.map((tab) => {
          const isActive = isTabActive(tab.path);

          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`flex items-center gap-1.5 px-2 lg:px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#0D7A53] text-white shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-amber-300 text-amber-950'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => setCommandSearchOpen(true)}
          className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs text-xs"
          title="Search documents & vendors (⌘K)"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden xl:inline text-slate-400 font-normal">Search...</span>
          <kbd className="hidden lg:inline-block font-mono text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
            ⌘K
          </kbd>
        </button>

        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer shadow-2xs relative"
            title="Operational Alerts"
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadAlerts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white shadow-xs">
                {unreadAlerts.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-11 w-80 sm:w-84 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="h-8 px-2 flex items-center justify-between border-b border-slate-100 mb-1">
                <span className="text-xs font-bold text-slate-900">
                  Validation Work Queue
                </span>
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  {unreadAlerts.length} Attention
                </span>
              </div>

              {unreadAlerts.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  <CheckCircle2 className="w-5 h-5 text-[#0D7A53] mx-auto mb-1.5" />
                  All documents verified • Review queue is clear
                </div>
              ) : (
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {unreadAlerts.slice(0, 5).map((doc) => (
                    <Link
                      key={doc.id}
                      href={`/review/${doc.id}`}
                      onClick={() => setNotificationsOpen(false)}
                      className="w-full text-left p-2 rounded-xl hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer border border-transparent hover:border-slate-100"
                    >
                      <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                        <AlertTriangle className="w-3 h-3" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {doc.filename}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {doc.vendor.name} • {doc.flags[0]?.message || 'Needs review'}
                        </div>
                      </div>
                    </Link>
                  ))}
                  <div className="pt-2 border-t border-slate-100 text-center">
                    <Link
                      href="/review"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs font-semibold text-[#0D7A53] hover:underline cursor-pointer"
                    >
                      Open Full Review Queue ({unreadAlerts.length}) →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShortcutsOpen(true)}
          className="hidden sm:flex w-8.5 h-8.5 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50 items-center justify-center transition-colors cursor-pointer shadow-2xs"
          title="Keyboard shortcuts (?)"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setUploadModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload Documents</span>
          <span className="sm:hidden">Upload</span>
        </button>
      </div>
    </header>
  );
};
