"use client";

import { Badge, Glass } from "@/components/ui";
import { useSovereign } from "@/lib/store";

export default function AutomationPage() {
  const { state } = useSovereign();
  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Automation</p>
        <h1 className="text-2xl">Workflow control</h1>
        <p className="text-sm muted">Automations remain inactive until the required integration is connected and tested. Nothing on this screen is armed.</p>
      </Glass>
      {state.automations.map((item) => (
        <Glass key={item.id} className="grid gap-2">
          <div className="flex justify-between gap-3">
            <p>{item.name}</p>
            <Badge tone="crimson">{item.connected ? "Connected" : "Not operational"}</Badge>
          </div>
          <p className="text-sm muted">Trigger: {item.trigger}</p>
          <p className="text-sm muted">Action: {item.action}</p>
          <p className="text-sm">Status: {item.status}. Spending limit, retries, and approval rules will be configurable after integrations exist.</p>
        </Glass>
      ))}
    </div>
  );
}
