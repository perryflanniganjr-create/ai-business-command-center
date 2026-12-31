"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { titleCaseStatus } from "@/lib/format";
import { useSovereign } from "@/lib/store";
import type { MissionStatus } from "@/lib/types";

const STATUSES: MissionStatus[] = ["draft", "assigned", "scheduled", "in_progress", "awaiting_authorization", "completed", "failed", "suspended", "cancelled"];

export default function MissionDetailPage() {
  const params = useParams<{ id: string }>();
  const { state, dispatch } = useSovereign();
  const mission = state.missions.find((item) => item.id === params.id);

  if (!mission) {
    return (
      <Glass>
        <p>Mission not found.</p>
        <Link href="/missions">Return</Link>
      </Glass>
    );
  }

  const assignee = state.personnel.find((person) => person.id === mission.assigneeId);
  const business = state.businesses.find((item) => item.id === mission.businessId);

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-3">
        <div className="flex justify-between gap-3">
          <p className="display text-xs gold-text">Mission</p>
          <Badge tone={mission.origin === "demonstration" ? "crimson" : "gold"}>{mission.origin}</Badge>
        </div>
        <h1 className="text-2xl">{mission.title}</h1>
        <p className="text-sm leading-6 muted">{mission.summary}</p>
        <p className="text-sm">
          {business?.name ?? "Empire-wide"} · {assignee?.name ?? "Unassigned"} · {mission.progress}% 
        </p>
        <Field label="Status">
          <select
            className="field"
            value={mission.status}
            onChange={(event) => dispatch({ type: "mission.status", id: mission.id, status: event.target.value as MissionStatus })}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {titleCaseStatus(status)}
              </option>
            ))}
          </select>
        </Field>
        <p className="text-sm muted">Changing status updates the local mission record only.</p>
        <Button
          type="button"
          tone="crimson"
          onClick={() => dispatch({ type: "mission.status", id: mission.id, status: "cancelled" })}
        >
          Cancel mission
        </Button>
      </Glass>
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Activity log</p>
        {mission.log.map((entry) => (
          <p key={entry} className="text-sm muted">
            {entry}
          </p>
        ))}
      </Glass>
    </div>
  );
}
