"use client";

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAppStore } from '../../store/useAppStore';
import { useDataBootstrap } from '../../hooks/useDataBootstrap';
import { Topbar } from './Topbar';
import { ToastContainer } from './ToastContainer';
import { CommandSearchModal } from './CommandSearchModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { UploadModal } from '../documents/UploadModal';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { RefreshCw } from 'lucide-react';

export const AppLayoutWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const { isDarkMode, currentPath, addToast } = useAppStore();
  const { isReady, error, useApi } = useDataBootstrap();

  // Keep store's currentPath in sync with Next.js pathname
  useEffect(() => {
    if (pathname && pathname !== currentPath) {
      useAppStore.setState({ currentPath: pathname });
    }
  }, [pathname, currentPath]);

  // Sync dark mode class with HTML document root
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (error && useApi) {
      addToast('Unable to load data from API', error, 'error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const isLanding = pathname === '/';
  const isWorkspacePage = pathname === '/documents';

  // Marketing landing: no app chrome
  if (isLanding) {
    return (
      <div className="min-h-screen bg-white text-slate-800 font-sans selection:bg-[#0D7A53] selection:text-white">
        {children}
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="h-screen h-[100dvh] bg-[#EFF3F0] text-slate-800 flex flex-col font-sans selection:bg-[#0D7A53] selection:text-white overflow-hidden">
      {/* Primary Top Header Navigation */}
      <Topbar />

      {/* Main Workspace Viewport */}
      <main
        className={`flex-1 min-h-0 flex flex-col px-2 sm:px-3 lg:px-4 py-2 sm:py-3 bg-[#EFF3F0] ${
          isWorkspacePage ? 'overflow-y-auto lg:overflow-hidden' : 'overflow-y-auto'
        }`}
      >
        <div className="w-full flex-1 min-h-0 flex flex-col">
          {!isReady ? (
            <div className="p-4">
              <SkeletonLoader rows={8} />
            </div>
          ) : error && useApi ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <p className="text-sm font-semibold text-slate-800">Unable to load data from the backend</p>
              <p className="text-xs text-slate-500 max-w-md">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0D7A53] rounded-xl cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      {/* Global Modals & Notifications */}
      <UploadModal />
      <CommandSearchModal />
      <KeyboardShortcutsModal />
      <ToastContainer />
    </div>
  );
};
