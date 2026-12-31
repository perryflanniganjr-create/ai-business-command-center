"use client";

import { Glass } from "@/components/ui";
import { money } from "@/lib/format";
import { useSovereign } from "@/lib/store";

export default function IntelligencePage() {
  const { state } = useSovereign();
  const active = state.businesses.filter((business) => business.status === "active");
  const revenue = active.reduce((sum, business) => sum + business.revenue, 0);
  const expenses = active.reduce((sum, business) => sum + business.expenses, 0);

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Intelligence</p>
        <h1 className="text-2xl">Research and analytics</h1>
        <p className="text-sm muted">Verified local totals are separated from recommendations. External research is unavailable until a source is connected.</p>
      </Glass>
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Verified local figures</p>
        <p className="text-sm">Demonstration revenue: {money(revenue)}</p>
        <p className="text-sm">Demonstration expenses: {money(expenses)}</p>
        <p className="text-sm">Demonstration net: {money(revenue - expenses)}</p>
        <p className="text-sm">Personnel profiles: {state.personnel.length}. Operational agents: 0.</p>
      </Glass>
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Business performance</p>
        {active.map((business) => (
          <div key={business.id}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{business.name}</span>
              <span>{money(business.revenue - business.expenses)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-[#b8860b]" style={{ width: `${Math.min(100, Math.max(8, ((business.revenue - business.expenses) / Math.max(revenue, 1)) * 100))}%` }} />
            </div>
          </div>
        ))}
      </Glass>
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Recommendations</p>
        <p className="text-sm leading-6">Recommendation, not a verified finding: review the pending authorization requests before any later integration is considered.</p>
        <p className="text-sm leading-6 muted">Market research, competitor research, and opportunity discovery are not connected. No external source links are available yet.</p>
      </Glass>
    </div>
  );
}
