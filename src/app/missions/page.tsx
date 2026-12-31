"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { nowIso, titleCaseStatus, uid } from "@/lib/format";
import { useSovereign } from "@/lib/store";
import type { Mission, MissionPriority, MissionStatus } from "@/lib/types";

const COLUMNS: MissionStatus[] = ["draft", "assigned", "in_progress", "awaiting_authorization", "completed", "suspended"];

function MissionsInner() {
  const params = useSearchParams();
  const { state, dispatch } = useSovereign();
  const [open, setOpen] = useState(params.get("create") === "1");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [priority, setPriority] = useState<MissionPriority>("important");
  const [businessId, setBusinessId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");

  function create() {
    if (!title.trim()) return;
    const mission: Mission = {
      id: uid("msn"),
      title: title.trim(),
      summary: summary.trim() || "Local mission record.",
      businessId: businessId || null,
      assigneeId: assigneeId || null,
      priority,
      status: "draft",
      deadline: null,
      progress: 0,
      origin: "local",
      createdAt: nowIso(),
      updatedAt: nowIso(),
      log: ["Mission created locally. No agent execution occurred."],
    };
    dispatch({ type: "mission.upsert", mission });
    setTitle("");
    setSummary("");
    setOpen(false);
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Missions</p>
        <h1 className="text-2xl">Projects and assignments</h1>
        <p className="text-sm muted">Status changes are local records. They do not dispatch an operational agent.</p>
      </Glass>
      <Button type="button" onClick={() => setOpen((value) => !value)}>
        Create mission
      </Button>
      {open ? (
        <Glass className="grid gap-3">
          <Field label="Title">
            <input className="field" value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <Field label="Summary">
            <textarea className="field" value={summary} onChange={(event) => setSummary(event.target.value)} />
          </Field>
          <Field label="Priority">
            <select className="field" value={priority} onChange={(event) => setPriority(event.target.value as MissionPriority)}>
              <option value="routine">Routine</option>
              <option value="important">Important</option>
              <option value="high">High Priority</option>
              <option value="critical">Critical</option>
            </select>
          </Field>
          <Field label="Business">
            <select className="field" value={businessId} onChange={(event) => setBusinessId(event.target.value)}>
              <option value="">Empire-wide</option>
              {state.businesses.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Assignee profile">
            <select className="field" value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)}>
              <option value="">Unassigned</option>
              {state.personnel.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </Field>
          <Button type="button" onClick={create}>
            Record mission
          </Button>
        </Glass>
      ) : null}
      <div className="kanban">
        {COLUMNS.map((status) => (
          <Glass key={status} className="grid content-start gap-3">
            <p className="display text-[0.65rem] gold-text">{titleCaseStatus(status)}</p>
            {state.missions
              .filter((mission) => mission.status === status)
              .map((mission) => (
                <Link key={mission.id} href={`/missions/${mission.id}`} className="rounded-2xl border border-[#d4af37]/25 p-3">
                  <p className="text-sm">{mission.title}</p>
                  <div className="mt-2 flex gap-2">
                    <Badge tone={mission.priority === "critical" ? "crimson" : "gold"}>{mission.priority}</Badge>
                    <Badge tone="muted">{mission.origin}</Badge>
                  </div>
                </Link>
              ))}
          </Glass>
        ))}
      </div>
    </div>
  );
}

export default function MissionsPage() {
  return (
    <Suspense fallback={<p className="muted">Loading Missions…</p>}>
      <MissionsInner />
    </Suspense>
  );
}
