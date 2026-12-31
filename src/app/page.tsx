"use client";

import Link from "next/link";
import { IntelligenceCore } from "@/components/IntelligenceCore";
import { Badge, Button, Glass } from "@/components/ui";
import { greetingForHour, money } from "@/lib/format";
import { useSession } from "@/lib/session";
import { deriveCoreState, useSovereign } from "@/lib/store";

const SHORTCUTS = [
  { href: "/empire?create=1", label: "New business" },
  { href: "/personnel?create=1", label: "New profile" },
  { href: "/missions?create=1", label: "New mission" },
  { href: "/authorization", label: "Authorizations" },
  { href: "/treasury", label: "Treasury" },
  { href: "/intelligence", label: "Intelligence" },
];

export default function CorePage() {
  const { state } = useSovereign();
  const session = useSession();
  const active = state.businesses.filter((business) => business.status === "active");
  const revenue = active.reduce((sum, business) => sum + business.revenue, 0);
  const expenses = active.reduce((sum, business) => sum + business.expenses, 0);
  const pending = state.authorizations.filter((item) => item.status === "pending");
  const missions = state.missions.filter((mission) => !["completed", "cancelled"].includes(mission.status));
  const deadlines = state.missions.filter((mission) => mission.deadline && !["completed", "cancelled"].includes(mission.status)).slice(0, 3);
  const core = deriveCoreState({
    online: session.snapshot.online,
    listening: session.listening,
    processing: session.processing,
    speaking: session.speaking,
    executing: session.executing,
    emergencyStop: state.emergencyStop,
    pendingAuthorizations: pending.length,
    criticalAlerts: state.alerts.filter((alert) => alert.severity === "critical").length,
  });
  const greeting = greetingForHour(new Date().getHours());

  return (
    <div className="grid gap-5 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Executive Command Center</p>
        <h1 className="text-2xl leading-tight">
          {greeting}, {state.settings.addressAs}.
        </h1>
        <p className="muted text-sm leading-6">Welcome back. What are your orders? This headquarters is in demonstration mode.</p>
      </Glass>

      <div className="pt-2">
        <IntelligenceCore state={core} reducedMotion={state.settings.reducedMotion} onOpen={() => session.setCommandOpen(true)} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" tone="crimson" onClick={() => session.setCommandOpen(true)}>
          Voice or text
        </Button>
        <Link href="/authorization" className="btn btn-ghost grid place-items-center">
          {pending.length} approvals
        </Link>
      </div>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Daily briefing</p>
        <p className="text-sm leading-6">
          {active.length} active demonstration businesses, {state.personnel.length} personnel profiles, {missions.length} open missions, and {pending.length} pending authorizations.
          No operational agent is connected. Figures below are entered demonstration records.
        </p>
      </Glass>

      <div className="grid grid-cols-2 gap-3">
        <Metric label="Businesses" value={String(active.length)} />
        <Metric label="Personnel" value={String(state.personnel.length)} />
        <Metric label="Missions" value={String(missions.length)} />
        <Metric label="Authorizations" value={String(pending.length)} />
        <Metric label="Revenue" value={money(revenue)} />
        <Metric label="Expenses" value={money(expenses)} />
        <Metric label="Net profit" value={money(revenue - expenses)} />
        <Metric label="Agents online" value="0" />
      </div>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Upcoming deadlines</p>
        {deadlines.length === 0 ? <p className="text-sm muted">No open deadlines.</p> : null}
        {deadlines.map((mission) => (
          <Link key={mission.id} href={`/missions/${mission.id}`} className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm">
            <span>{mission.title}</span>
            <Badge>{mission.deadline}</Badge>
          </Link>
        ))}
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Alerts</p>
        {state.alerts.map((alert) => (
          <div key={alert.id}>
            <p className="text-sm champagne">{alert.title}</p>
            <p className="text-sm muted">{alert.detail}</p>
          </div>
        ))}
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Quick commands</p>
        <div className="grid grid-cols-2 gap-2">
          {SHORTCUTS.map((item) => (
            <Link key={item.href} href={item.href} className="btn btn-ghost grid place-items-center text-center">
              {item.label}
            </Link>
          ))}
        </div>
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Recent activity</p>
        {state.activity.slice(0, 5).map((item) => (
          <p key={item.id} className="text-sm muted">
            {item.message}
          </p>
        ))}
      </Glass>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Glass className="metric">
      <p className="display text-[0.62rem] gold-text">{label}</p>
      <p className="mt-2 text-xl">{value}</p>
    </Glass>
  );
}
