"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { disconnectedSnapshot } from "./store";
import type { SystemSnapshot } from "./types";

interface SessionValue {
  snapshot: SystemSnapshot;
  listening: boolean;
  processing: boolean;
  speaking: boolean;
  executing: boolean;
  commandOpen: boolean;
  startupDone: boolean;
  setListening: (value: boolean) => void;
  setProcessing: (value: boolean) => void;
  setSpeaking: (value: boolean) => void;
  setExecuting: (value: boolean) => void;
  setCommandOpen: (value: boolean) => void;
  setStartupDone: (value: boolean) => void;
  refreshHealth: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<SystemSnapshot>(disconnectedSnapshot);
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [startupDone, setStartupDone] = useState(false);

  const refreshHealth = useCallback(async () => {
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) throw new Error("health");
      const body = (await response.json()) as { ok?: boolean; checkedAt?: string };
      setSnapshot({
        mode: "demonstration",
        online: Boolean(body.ok),
        health: body.ok ? "ok" : "degraded",
        checkedAt: body.checkedAt ?? new Date().toISOString(),
        providersConnected: [],
        agentsOperational: 0,
        database: "local-demonstration",
        authentication: "not-enforced",
      });
    } catch {
      setSnapshot({ ...disconnectedSnapshot, checkedAt: new Date().toISOString() });
    }
  }, []);

  useEffect(() => {
    const start = window.setTimeout(() => {
      void refreshHealth();
    }, 0);
    const timer = window.setInterval(() => void refreshHealth(), 30000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [refreshHealth]);

  const value = useMemo(
    () => ({
      snapshot,
      listening,
      processing,
      speaking,
      executing,
      commandOpen,
      startupDone,
      setListening,
      setProcessing,
      setSpeaking,
      setExecuting,
      setCommandOpen,
      setStartupDone,
      refreshHealth,
    }),
    [snapshot, listening, processing, speaking, executing, commandOpen, startupDone, refreshHealth],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("Session is unavailable.");
  return value;
}
