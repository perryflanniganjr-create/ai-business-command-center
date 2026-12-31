"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { money, nowIso, titleCaseStatus } from "@/lib/format";
import { useSovereign } from "@/lib/store";
import type { PersonnelStatus } from "@/lib/types";

const STATUSES: PersonnelStatus[] = ["available", "working", "listening", "processing", "scheduled", "awaiting_authorization", "offline", "suspended", "error"];

export default function PersonnelDetailPage() {
  const params = useParams<{ id: string }>();
  const { state, dispatch } = useSovereign();
  const person = state.personnel.find((item) => item.id === params.id);

  if (!person) {
    return (
      <Glass>
        <p>Personnel profile not found.</p>
        <Link href="/personnel">Return</Link>
      </Glass>
    );
  }

  const current = person;
  const department = state.departments.find((item) => item.id === current.departmentId);
  const business = state.businesses.find((item) => item.id === current.businessId);

  function save(patch: Partial<typeof current>) {
    dispatch({ type: "personnel.upsert", person: { ...current, ...patch, operational: false, updatedAt: nowIso() } });
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-3">
        <div className="flex justify-between gap-3">
          <p className="display text-xs gold-text">Personnel profile</p>
          <Badge tone="crimson">Not operational</Badge>
        </div>
        <h1 className="text-2xl">{person.name}</h1>
        <p className="champagne">{person.title}</p>
        <p className="text-sm muted">
          {department?.name} · {business?.name ?? "Unassigned business"}
        </p>
        <p className="text-sm leading-6">
          This profile can be configured here. It is not connected to an AI model, and it cannot execute missions.
        </p>
        <Field label="Status">
          <select
            className="field"
            value={person.status}
            onChange={(event) => dispatch({ type: "personnel.status", id: person.id, status: event.target.value as PersonnelStatus })}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {titleCaseStatus(status)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Personality">
          <textarea className="field" defaultValue={person.personality} onBlur={(event) => save({ personality: event.target.value })} />
        </Field>
        <Field label="Operating instructions">
          <textarea className="field" defaultValue={person.instructions} onBlur={(event) => save({ instructions: event.target.value })} />
        </Field>
        <Field label="Provider">
          <select className="field" value={person.provider} onChange={(event) => save({ provider: event.target.value })}>
            <option value="unassigned">Unassigned — no paid provider</option>
            <option value="openai">OpenAI — not connected</option>
            <option value="grok">Grok — not connected</option>
            <option value="claude">Claude — not connected</option>
            <option value="gemini">Gemini — not connected</option>
          </select>
        </Field>
        <p className="text-sm muted">Selecting a provider records a preference only. No API is activated and no credential is stored in this browser form.</p>
        <p className="text-sm">Spending limit {money(person.spendingLimit)} · Monthly cost {money(person.monthlyCost)}</p>
        <p className="text-sm">Approval required: {person.approvalRequired ? "Yes" : "No"}</p>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" tone="ghost" onClick={() => dispatch({ type: "personnel.status", id: person.id, status: "suspended" })}>
            Pause
          </Button>
          <Button type="button" tone="crimson" onClick={() => dispatch({ type: "personnel.status", id: person.id, status: "offline" })}>
            Deactivate
          </Button>
        </div>
      </Glass>
    </div>
  );
}
