"use client";

import Link from "next/link";
import { Button, Field, Glass } from "@/components/ui";
import { useSession } from "@/lib/session";
import { useSovereign } from "@/lib/store";

const MODULES = [
  { href: "/intelligence", label: "Intelligence" },
  { href: "/communications", label: "Communications" },
  { href: "/authorization", label: "Authorization" },
  { href: "/automation", label: "Automation" },
  { href: "/development", label: "Development" },
  { href: "/treasury", label: "Treasury" },
  { href: "/vault", label: "Vault" },
];

const INTEGRATIONS = ["OpenAI", "Grok", "Claude", "Gemini", "GitHub", "Supabase", "Vercel", "Google Workspace", "Email", "Calendar", "n8n"];

export default function SystemsPage() {
  const { state, dispatch } = useSovereign();
  const session = useSession();

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sovereign-demonstration-export.json";
    anchor.click();
    URL.revokeObjectURL(url);
    dispatch({ type: "activity", module: "systems", message: "Exported local demonstration records from this device." });
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Systems</p>
        <h1 className="text-2xl">Configuration center</h1>
        <p className="text-sm muted">Credentials stay off the client. Phase 1 stores preferences and demonstration records on this device only.</p>
      </Glass>

      <Glass className="grid grid-cols-2 gap-2">
        {MODULES.map((item) => (
          <Link key={item.href} href={item.href} className="btn btn-ghost grid place-items-center">
            {item.label}
          </Link>
        ))}
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">System status</p>
        <p className="text-sm">Mode: demonstration</p>
        <p className="text-sm">Status service: {session.snapshot.health}</p>
        <p className="text-sm">Last check: {session.snapshot.checkedAt ?? "Not checked"}</p>
        <p className="text-sm">Authentication: not enforced</p>
        <p className="text-sm">Database: local demonstration storage</p>
        <p className="text-sm">Operational agents: 0</p>
        <Button type="button" tone="ghost" onClick={() => void session.refreshHealth()}>
          Recheck status
        </Button>
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Appearance and voice</p>
        <Field label="Address me as">
          <select
            className="field"
            value={state.settings.addressAs}
            onChange={(event) => dispatch({ type: "settings", patch: { addressAs: event.target.value as "Sir" | "Mr. Flannigan" } })}
          >
            <option value="Sir">Sir</option>
            <option value="Mr. Flannigan">Mr. Flannigan</option>
          </select>
        </Field>
        <label className="flex items-center justify-between gap-3 text-sm">
          Skip startup sequence
          <input type="checkbox" checked={state.settings.skipStartup} onChange={(event) => dispatch({ type: "settings", patch: { skipStartup: event.target.checked } })} />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm">
          Reduced motion
          <input type="checkbox" checked={state.settings.reducedMotion} onChange={(event) => dispatch({ type: "settings", patch: { reducedMotion: event.target.checked } })} />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm">
          Interface sounds
          <input type="checkbox" checked={state.settings.soundEnabled} onChange={(event) => dispatch({ type: "settings", patch: { soundEnabled: event.target.checked } })} />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm">
          Speak replies
          <input type="checkbox" checked={state.settings.speakReplies} onChange={(event) => dispatch({ type: "settings", patch: { speakReplies: event.target.checked } })} />
        </label>
        <Field label={`Speaking speed ${state.settings.speechRate.toFixed(1)}`}>
          <input
            type="range"
            min="0.7"
            max="1.4"
            step="0.1"
            value={state.settings.speechRate}
            onChange={(event) => dispatch({ type: "settings", patch: { speechRate: Number(event.target.value) } })}
          />
        </Field>
        <label className="flex items-center justify-between gap-3 text-sm">
          Dismiss demonstration banner
          <input
            type="checkbox"
            checked={state.settings.demoBannerDismissed}
            onChange={(event) => dispatch({ type: "settings", patch: { demoBannerDismissed: event.target.checked } })}
          />
        </label>
      </Glass>

      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Integrations</p>
        {INTEGRATIONS.map((name) => (
          <p key={name} className="text-sm muted">
            {name}: not connected. No paid service has been activated.
          </p>
        ))}
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Data controls</p>
        <Button type="button" onClick={exportData}>
          Export local records
        </Button>
        <Button
          type="button"
          tone="crimson"
          onClick={() => {
            localStorage.removeItem("sovereign.demo.v1");
            dispatch({ type: "reset" });
          }}
        >
          Reset demonstration data
        </Button>
        <p className="text-sm muted">Reset restores the seeded demonstration records on this device. It does not contact an external service.</p>
      </Glass>
    </div>
  );
}
