"use client";

import type { CoreState } from "@/lib/types";

export function SingularityCore({
  state = "standby",
  reducedMotion = false,
  size = "hero",
}: {
  state?: CoreState;
  reducedMotion?: boolean;
  size?: "hero" | "compact" | "startup";
}) {
  return (
    <span className={`singularity singularity-${size}`} data-state={state} data-reduced={reducedMotion ? "true" : "false"} aria-hidden="true">
      <span className="singularity-distort" />
      <span className="singularity-orbit orbit-a" />
      <span className="singularity-orbit orbit-b" />
      <span className="singularity-orbit orbit-c" />
      <span className="singularity-horizon" />
      <span className="singularity-void" />
      <span className="singularity-lens" />
    </span>
  );
}
