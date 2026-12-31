"use client";

import type { CoreState } from "@/lib/types";

const LABELS: Record<CoreState, string> = {
  standby: "Standby",
  listening: "Listening",
  processing: "Processing",
  speaking: "Speaking",
  executing: "Executing",
  authorization_required: "Authorization required",
  critical_alert: "Critical alert",
  offline: "Offline",
};

export function IntelligenceCore({
  state,
  reducedMotion,
  onOpen,
}: {
  state: CoreState;
  reducedMotion: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="grid justify-items-center gap-4">
      <button type="button" className="core-stage" data-state={state} data-reduced={reducedMotion ? "true" : "false"} onClick={onOpen} aria-label={`Intelligence core, ${LABELS[state]}. Open command interface.`}>
        <span className="core-ring outer" />
        <span className="core-ring mid" />
        <span className="core-ring inner" />
        <span className="core-glow" />
        <span className="core-emblem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-512.png" alt="" className="h-full w-full object-cover" />
        </span>
      </button>
      <p className="display text-center text-[0.68rem] gold-text">{LABELS[state]}</p>
      {state === "authorization_required" ? (
        <p className="max-w-xs px-4 text-center text-sm muted">Pending requests await your decision. Headquarters remains available.</p>
      ) : null}
    </div>
  );
}
