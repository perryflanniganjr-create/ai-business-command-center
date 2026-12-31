"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { moduleFromPath } from "@/lib/commands";
import { SessionProvider, useSession } from "@/lib/session";
import { SovereignProvider, useSovereign } from "@/lib/store";
import { CommandPanel } from "./CommandPanel";
import { SingularityCore } from "./SingularityCore";
import { StartupSequence } from "./StartupSequence";

const PRIMARY = [
  { href: "/", label: "Core" },
  { href: "/empire", label: "Empire" },
  { href: "/personnel", label: "Personnel" },
  { href: "/missions", label: "Missions" },
  { href: "/systems", label: "Systems" },
];

function ShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state } = useSovereign();
  const session = useSession();
  const current = moduleFromPath(pathname);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  return (
    <div className="sovereign-shell">
      <StartupSequence />
      <header className="flex items-center justify-between px-4 pb-3 pt-4">
        <div className="flex items-center gap-3">
          <SingularityCore size="compact" reducedMotion={state.settings.reducedMotion} />
          <div>
            <p className="display text-[0.7rem] gold-text">S.O.V.E.R.E.I.G.N.</p>
            <p className="text-xs muted">Your Empire. Your Intelligence. Your Command.</p>
          </div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => session.setCommandOpen(true)}>
          Command
        </button>
      </header>
      {!state.settings.demoBannerDismissed ? (
        <div className="demo-banner mx-4 mb-4 rounded-2xl px-4 py-3 text-sm leading-6">
          Demonstration mode. Records on this device are sample data, not live business accounts. No AI provider, payment service, or external channel is connected.
        </div>
      ) : null}
      {state.emergencyStop ? (
        <div className="mx-4 mb-4 rounded-2xl border border-[#ff0033] bg-[#350008] px-4 py-3 text-sm">
          Emergency stop is engaged. Local active missions were suspended. No external execution was connected.
        </div>
      ) : null}
      <main className="px-4">{children}</main>
      <nav className="nav-dock" aria-label="Primary">
        <div className="glass mx-auto grid max-w-3xl grid-cols-5 rounded-3xl px-1 py-2">
          {PRIMARY.map((item) => {
            const active = item.href === "/" ? current === "core" : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`nav-item ${active ? "active" : ""}`}>
                <span aria-hidden="true">{active ? "◆" : "◇"}</span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <CommandPanel />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SovereignProvider>
      <SessionProvider>
        <ShellFrame>{children}</ShellFrame>
      </SessionProvider>
    </SovereignProvider>
  );
}
