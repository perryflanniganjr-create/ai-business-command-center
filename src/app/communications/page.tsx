"use client";

import { useMemo, useState } from "react";
import { Badge, Glass } from "@/components/ui";
import { useSovereign } from "@/lib/store";

export default function CommunicationsPage() {
  const { state } = useSovereign();
  const [type, setType] = useState("all");
  const [businessId, setBusinessId] = useState("all");
  const items = useMemo(
    () =>
      state.communications.filter((item) => (type === "all" || item.type === type) && (businessId === "all" || item.businessId === businessId)),
    [businessId, state.communications, type],
  );

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Communications</p>
        <h1 className="text-2xl">Messages and reports</h1>
        <p className="text-sm muted">External sending is blocked. Email, calendar reminders, and customer channels are not connected.</p>
      </Glass>
      <div className="grid grid-cols-2 gap-3">
        <select className="field" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="all">All types</option>
          <option value="internal">Internal</option>
          <option value="briefing">Briefing</option>
          <option value="report">Report</option>
          <option value="notification">Notification</option>
          <option value="customer">Customer</option>
        </select>
        <select className="field" value={businessId} onChange={(event) => setBusinessId(event.target.value)}>
          <option value="all">All businesses</option>
          {state.businesses.map((business) => (
            <option key={business.id} value={business.id}>
              {business.name}
            </option>
          ))}
        </select>
      </div>
      {items.map((item) => (
        <Glass key={item.id} className="grid gap-2">
          <div className="flex justify-between gap-3">
            <p>{item.subject}</p>
            <Badge tone={item.external ? "crimson" : "gold"}>{item.external ? "External channel unavailable" : "Internal"}</Badge>
          </div>
          <p className="text-sm muted">{item.body}</p>
        </Glass>
      ))}
    </div>
  );
}
