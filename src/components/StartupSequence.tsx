"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSession } from "@/lib/session";
import { useSovereign } from "@/lib/store";
import { Button } from "./ui";

const STEPS = [
  "INITIALIZING INTELLIGENCE CORE",
  "VERIFYING EXECUTIVE ACCESS",
  "ESTABLISHING SECURE CONNECTION",
  "LOADING ENTERPRISE INTELLIGENCE",
  "SYNCHRONIZING PERSONNEL",
  "AWAITING COMMAND",
];

function subscribeStartup() {
  return () => undefined;
}

function readSessionSkip() {
  return sessionStorage.getItem("sovereign.startup") === "skipped";
}

export function StartupSequence() {
  const { state } = useSovereign();
  const { snapshot, setStartupDone, startupDone, refreshHealth } = useSession();
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const sessionSkipped = useSyncExternalStore(subscribeStartup, readSessionSkip, () => false);

  const hidden = dismissed || startupDone || state.settings.skipStartup || sessionSkipped;
  const stepIndex = state.settings.reducedMotion ? STEPS.length - 1 : index;

  useEffect(() => {
    if (hidden) return;
    const healthTimer = window.setTimeout(() => {
      void refreshHealth();
    }, 0);
    if (state.settings.reducedMotion) {
      return () => window.clearTimeout(healthTimer);
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current >= STEPS.length - 1 ? current : current + 1));
    }, 700);
    return () => {
      window.clearTimeout(healthTimer);
      window.clearInterval(timer);
    };
  }, [hidden, refreshHealth, state.settings.reducedMotion]);

  if (!state.hydrated || hidden) return null;

  const status = [
    "Local interface loaded.",
    "Demonstration mode. Authentication is not enforced.",
    snapshot.health === "ok" ? "Local status service responded." : "Local status service has not confirmed a secure external connection.",
    "Demonstration records are available on this device.",
    "Personnel profiles loaded. Zero operational agents connected.",
    "Awaiting your command.",
  ][stepIndex];

  function finish(skip: boolean) {
    if (skip) sessionStorage.setItem("sovereign.startup", "skipped");
    setDismissed(true);
    setStartupDone(true);
  }

  return (
    <div className="startup">
      <div className="grid w-full max-w-md gap-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="S.O.V.E.R.E.I.G.N. emblem" className="mx-auto h-28 w-28 rounded-full" />
        <div>
          <p className="display text-xl gold-text">S.O.V.E.R.E.I.G.N.</p>
          <p className="mt-3 display text-sm champagne startup-line" key={STEPS[stepIndex]}>
            {STEPS[stepIndex]}
          </p>
          <p className="mt-3 text-sm muted">{status}</p>
        </div>
        <div className="grid gap-3">
          <Button type="button" onClick={() => finish(false)} disabled={stepIndex < STEPS.length - 1}>
            Enter headquarters
          </Button>
          <Button type="button" tone="ghost" onClick={() => finish(true)}>
            Skip sequence
          </Button>
        </div>
      </div>
    </div>
  );
}
