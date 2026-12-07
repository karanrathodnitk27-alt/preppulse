'use client';

import {
  Check,
  CheckCircle2,
  CloudOff,
  Copy,
  Download,
  RefreshCw,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { toLocalDateKey } from '@/lib/utils';

export function SyncModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    state,
    cloudSyncEnabled,
    lanIps,
    syncStatus,
    lastSyncedAt,
    syncNow,
    importBackup,
  } = usePrepPulse();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  if (!open) return null;

  const port =
    typeof window !== 'undefined' && window.location.port
      ? `:${window.location.port}`
      : ':3000';
  const phoneUrls = lanIps.map((ip) => `http://${ip}${port}`);

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `preppulse-backup-${toLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      message: 'Exported JSON backup of your progress and Revision Queue.',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const ok = await importBackup(parsed);
      if (!ok) {
        setFeedback({
          type: 'error',
          message: 'Invalid backup file. Please select a PrepPulse JSON export.',
        });
      } else {
        setFeedback({
          type: 'success',
          message: 'Backup restored and synced to server!',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not read JSON file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md animate-pop rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            Sync, Mobile App & Backup
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sync modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-xs text-zinc-400">
          Your progress automatically syncs between your PC and phone through your local Next.js server, plus you can export/import JSON backups anytime.
        </p>

        {/* Server Sync Status */}
        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium">
              {syncStatus === 'offline' ? (
                <>
                  <CloudOff className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-300">Server unreachable (local only)</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">
                    {syncStatus === 'syncing'
                      ? 'Syncing...'
                      : cloudSyncEnabled
                        ? 'Cloud Synced (24/7)'
                        : 'Synced with PC Server'}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => void syncNow()}
              disabled={syncStatus === 'syncing'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  syncStatus === 'syncing' ? 'animate-spin' : ''
                }`}
              />
              Sync Now
            </button>
          </div>
          {lastSyncedAt && (
            <p className="mt-2 text-[11px] text-zinc-500">
              Last synced: {new Date(lastSyncedAt).toLocaleTimeString()}
            </p>
          )}
        </div>

        {/* Export / Import */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center justify-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-500/15 px-3 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800"
          >
            <Upload className="h-4 w-4" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {feedback && (
          <div
            className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Phone Access & Install App */}
        <div className="mt-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 text-[11px] text-zinc-400">
          <p className="flex items-center gap-1.5 font-semibold text-zinc-200">
            <Smartphone className="h-3.5 w-3.5 text-indigo-400" />
            Install as Phone / Desktop App
          </p>

          {phoneUrls.length > 0 && (
            <div className="mt-2 space-y-1.5">
              <p className="text-zinc-400">Open on your phone (same Wi-Fi/hotspot):</p>
              {phoneUrls.slice(0, 2).map((url) => (
                <div
                  key={url}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5"
                >
                  <code className="font-mono text-emerald-300">{url}</code>
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl(url)}
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-white"
                  >
                    {copiedUrl === url ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          <p className="mt-2.5 leading-relaxed">
            <strong className="text-zinc-300">Android / PC Chrome:</strong> Tap the{' '}
            <span className="text-emerald-300">Install App</span> button (or browser menu → <em>Add to Home screen</em>).{' '}
            <strong className="text-zinc-300">iPhone Safari:</strong> Tap <em>Share → Add to Home Screen</em>.
          </p>
        </div>
      </div>
    </div>
  );
}
