'use client';

import {
  Cloud,
  CloudOff,
  Flame,
  Menu,
  RefreshCw,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { AiStatusModal } from '@/components/ui/AiStatusModal';
import { ApiKeyBanner } from '@/components/ui/ApiKeyBanner';
import { PwaInstallButton } from '@/components/pwa/PwaInstallButton';
import { SyncModal } from '@/components/ui/SyncModal';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const { state, aiEnabled, dueRevisionItems, syncStatus } = usePrepPulse();

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      {/* Desktop sidebar */}
      <div className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-64">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-xl text-zinc-300 hover:bg-zinc-800 hover:text-white active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/95 px-3 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 active:scale-95 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => setAiModalOpen(true)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition cursor-pointer active:scale-95 ${
                  aiEnabled
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {aiEnabled ? 'Gemini AI Active' : 'Seed Bank Mode'}
                </span>
                <span className="sm:hidden">
                  {aiEnabled ? 'AI' : 'Seed'}
                </span>
              </button>
              {dueRevisionItems.length > 0 && (
                <span className="hidden sm:inline-flex rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-medium text-amber-300">
                  {dueRevisionItems.length} Due for Revision
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <PwaInstallButton />
            <button
              type="button"
              onClick={() => setSyncModalOpen(true)}
              title="Sync & Backup"
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white active:scale-95"
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-400" />
              ) : syncStatus === 'offline' ? (
                <CloudOff className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span className="hidden xs:inline sm:inline">
                {syncStatus === 'syncing'
                  ? 'Syncing'
                  : syncStatus === 'offline'
                    ? 'Local'
                    : 'Synced'}
              </span>
            </button>

            <div className="flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              <span>{state.currentStreakDays}d Streak</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Zap className="h-3.5 w-3.5 text-indigo-400" />
              <span>{state.xp} XP</span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <ApiKeyBanner />
          {children}
        </main>
      </div>

      <SyncModal open={syncModalOpen} onClose={() => setSyncModalOpen(false)} />
      <AiStatusModal open={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </div>
  );
}
