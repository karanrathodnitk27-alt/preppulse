'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isDueForRevision } from '@/lib/srs';
import {
  createInitialUserState,
  markDailyChallengeDoneInState,
  normalizeImportedState,
  recordAttemptInState,
  removeRevisionItemInState,
  saveAiReviewInState,
  storageAdapter,
  toggleBookmarkInState,
} from '@/lib/storage';
import { AiPerformanceReview, Question, RevisionItem, UserState } from '@/types';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline';

interface PrepPulseContextValue {
  state: UserState;
  hydrated: boolean;
  now: Date | null;
  aiEnabled: boolean | null;
  cloudSyncEnabled: boolean;
  lanIps: string[];
  bannerDismissed: boolean;
  dismissBanner: () => void;
  dueRevisionItems: RevisionItem[];
  allRevisionItems: RevisionItem[];
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
  importBackup: (raw: unknown) => Promise<boolean>;
  recordAttempt: (params: {
    question: Question;
    selectedIndex: number;
    isCorrect: boolean;
    xpEarned: number;
    isRevisionReview?: boolean;
  }) => void;
  toggleBookmark: (question: Question) => void;
  removeRevisionItem: (questionId: string) => void;
  markDailyChallengeCompleted: () => void;
  saveAiReview: (review: AiPerformanceReview) => void;
  resetAllProgress: () => void;
}

const PrepPulseContext = createContext<PrepPulseContextValue | null>(null);

function toMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

function hasProgress(s: UserState): boolean {
  return (
    s.xp > 0 ||
    s.attempts.length > 0 ||
    Object.keys(s.revisionQueue).length > 0
  );
}

export function PrepPulseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(createInitialUserState);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null);
  const [cloudSyncEnabled, setCloudSyncEnabled] = useState(false);
  const [lanIps, setLanIps] = useState<string[]>([]);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const stateRef = useRef<UserState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const pushToServer = useCallback(async (nextState: UserState, force = false) => {
    setSyncStatus('syncing');
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: nextState, force }),
      });
      if (!res.ok) {
        setSyncStatus('offline');
        return;
      }
      const data = (await res.json()) as {
        state?: UserState;
        syncedAt?: string;
      };
      if (data.state && !force && toMs(data.state.updatedAt) > toMs(stateRef.current.updatedAt)) {
        storageAdapter.save(data.state);
        setState(data.state);
      }
      setLastSyncedAt(data.syncedAt ?? new Date().toISOString());
      setSyncStatus('synced');
    } catch {
      setSyncStatus('offline');
    }
  }, []);

  const syncNow = useCallback(async () => {
    setSyncStatus('syncing');
    try {
      const res = await fetch('/api/sync', { cache: 'no-store' });
      if (!res.ok) {
        setSyncStatus('offline');
        return;
      }
      const data = (await res.json()) as {
        state: UserState | null;
        syncedAt?: string;
      };
      const local = stateRef.current;
      const remote = data.state;

      if (!remote) {
        if (hasProgress(local)) {
          const stamped: UserState = {
            ...local,
            updatedAt: local.updatedAt || new Date().toISOString(),
          };
          storageAdapter.save(stamped);
          setState(stamped);
          await pushToServer(stamped, true);
          return;
        }
        setLastSyncedAt(data.syncedAt ?? new Date().toISOString());
        setSyncStatus('synced');
        return;
      }

      const localMs = toMs(local.updatedAt);
      const remoteMs = toMs(remote.updatedAt);

      if (!hasProgress(local) && hasProgress(remote)) {
        storageAdapter.save(remote);
        setState(remote);
      } else if (hasProgress(local) && localMs === 0 && !hasProgress(remote)) {
        const stamped: UserState = {
          ...local,
          updatedAt: new Date().toISOString(),
        };
        storageAdapter.save(stamped);
        setState(stamped);
        await pushToServer(stamped, true);
        return;
      } else if (remoteMs > localMs) {
        storageAdapter.save(remote);
        setState(remote);
      } else if (localMs > remoteMs) {
        await pushToServer(local);
        return;
      }

      setLastSyncedAt(data.syncedAt ?? new Date().toISOString());
      setSyncStatus('synced');
    } catch {
      setSyncStatus('offline');
    }
  }, [pushToServer]);

  useEffect(() => {
    let active = true;

    const hydrateAndSync = async () => {
      const loaded = storageAdapter.load();
      stateRef.current = loaded;
      if (active) {
        setState(loaded);
        setNow(new Date());
        setHydrated(true);
      }

      try {
        const dismissed = window.sessionStorage.getItem('preppulse_banner_dismissed');
        if (dismissed === '1' && active) setBannerDismissed(true);
      } catch {
        // ignore
      }

      await syncNow();
    };

    void hydrateAndSync();

    fetch('/api/status')
      .then((res) => res.json())
      .then(
        (data: {
          aiEnabled?: boolean;
          cloudSyncEnabled?: boolean;
          lanIps?: string[];
        }) => {
          if (!active) return;
          setAiEnabled(Boolean(data.aiEnabled));
          setCloudSyncEnabled(Boolean(data.cloudSyncEnabled));
          setLanIps(Array.isArray(data.lanIps) ? data.lanIps : []);
        },
      )
      .catch(() => {
        if (active) setAiEnabled(false);
      });

    try {
      if ('serviceWorker' in navigator && window.isSecureContext) {
        navigator.serviceWorker.register('/sw.js').catch(() => {
          // Ignore service worker registration failures
        });
      }
    } catch {
      // Ignore on browsers without serviceWorker support
    }

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncNow();
      }
    };
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    return () => {
      active = false;
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, [syncNow]);

  const updateAndPersist = useCallback(
    (updater: (prev: UserState) => UserState) => {
      setState((prev) => {
        const next = updater(prev);
        storageAdapter.save(next);
        stateRef.current = next;
        void pushToServer(next);
        return next;
      });
    },
    [pushToServer],
  );

  const recordAttempt = useCallback(
    (params: {
      question: Question;
      selectedIndex: number;
      isCorrect: boolean;
      xpEarned: number;
      isRevisionReview?: boolean;
    }) => {
      updateAndPersist((prev) => recordAttemptInState(prev, params));
    },
    [updateAndPersist],
  );

  const toggleBookmark = useCallback(
    (question: Question) => {
      updateAndPersist((prev) => toggleBookmarkInState(prev, question));
    },
    [updateAndPersist],
  );

  const removeRevisionItem = useCallback(
    (questionId: string) => {
      updateAndPersist((prev) => removeRevisionItemInState(prev, questionId));
    },
    [updateAndPersist],
  );

  const markDailyChallengeCompleted = useCallback(() => {
    updateAndPersist((prev) => markDailyChallengeDoneInState(prev));
  }, [updateAndPersist]);

  const saveAiReview = useCallback(
    (review: AiPerformanceReview) => {
      updateAndPersist((prev) => saveAiReviewInState(prev, review));
    },
    [updateAndPersist],
  );

  const importBackup = useCallback(
    async (raw: unknown): Promise<boolean> => {
      const normalized = normalizeImportedState(raw);
      if (!normalized) return false;
      storageAdapter.save(normalized);
      stateRef.current = normalized;
      setState(normalized);
      await pushToServer(normalized, true);
      return true;
    },
    [pushToServer],
  );

  const resetAllProgress = useCallback(() => {
    const fresh: UserState = {
      ...storageAdapter.reset(),
      updatedAt: new Date().toISOString(),
    };
    storageAdapter.save(fresh);
    stateRef.current = fresh;
    setState(fresh);
    void pushToServer(fresh, true);
  }, [pushToServer]);

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      window.sessionStorage.setItem('preppulse_banner_dismissed', '1');
    } catch {
      // ignore
    }
  }, []);

  const allRevisionItems = useMemo(
    () =>
      Object.values(state.revisionQueue).sort(
        (a, b) =>
          new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime(),
      ),
    [state.revisionQueue],
  );

  const dueRevisionItems = useMemo(
    () => (now ? allRevisionItems.filter((item) => isDueForRevision(item, now)) : []),
    [allRevisionItems, now],
  );

  const value: PrepPulseContextValue = {
    state,
    hydrated,
    now,
    aiEnabled,
    cloudSyncEnabled,
    lanIps,
    bannerDismissed,
    dismissBanner,
    dueRevisionItems,
    allRevisionItems,
    syncStatus,
    lastSyncedAt,
    syncNow,
    importBackup,
    recordAttempt,
    toggleBookmark,
    removeRevisionItem,
    markDailyChallengeCompleted,
    saveAiReview,
    resetAllProgress,
  };

  return (
    <PrepPulseContext.Provider value={value}>{children}</PrepPulseContext.Provider>
  );
}

export function usePrepPulse(): PrepPulseContextValue {
  const ctx = useContext(PrepPulseContext);
  if (!ctx) {
    throw new Error('usePrepPulse must be used within a PrepPulseProvider');
  }
  return ctx;
}
