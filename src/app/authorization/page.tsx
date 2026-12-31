"use client";

import { useState } from "react";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { money, titleCaseStatus } from "@/lib/format";
import { useSovereign } from "@/lib/store";

export default function AuthorizationPage() {
  const { state, dispatch } = useSovereign();
  const [note, setNote] = useState("");
  const pending = state.authorizations.filter((item) => item.status === "pending");
  const decided = state.authorizations.filter((item) => item.status !== "pending");

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Authorization</p>
        <h1 className="text-2xl">Executive approval center</h1>
        <p className="text-sm muted">You retain final authority. A decision is written to the local audit log. Approval does not perform a disconnected external action.</p>
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Emergency stop</p>
        <p className="text-sm leading-6">
          {state.emergencyStop
            ? "Emergency stop is engaged. Local active missions were suspended."
            : "Emergency stop is ready. No external agent execution is connected, so there is no remote action already in flight."}
        </p>
        {state.emergencyStop ? (
          <Button type="button" onClick={() => dispatch({ type: "emergency", engaged: false })}>
            Release emergency stop
          </Button>
        ) : (
          <Button type="button" tone="crimson" onClick={() => dispatch({ type: "emergency", engaged: true })}>
            Engage emergency stop
          </Button>
        )}
      </Glass>

      <Field label="Decision note">
        <input className="field" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional note for the audit log" />
      </Field>

      {pending.map((item) => {
        const business = state.businesses.find((entry) => entry.id === item.businessId);
        return (
          <Glass key={item.id} className="grid gap-3">
            <div className="flex justify-between gap-3">
              <p className="champagne">{item.title}</p>
              <Badge tone="crimson">{item.origin}</Badge>
            </div>
            <p className="text-sm">Requester: {item.requesterName}</p>
            <p className="text-sm">Business: {business?.name ?? "Empire-wide"}</p>
            <p className="text-sm">Action: {titleCaseStatus(item.action)}</p>
            <p className="text-sm leading-6">{item.reason}</p>
            <p className="text-sm">Estimated cost: {money(item.estimatedCost)}</p>
            <p className="text-sm leading-6">Risks: {item.risks}</p>
            <p className="text-sm leading-6">Expected outcome: {item.expectedOutcome}</p>
            <div className="grid gap-2">
              <Button type="button" onClick={() => dispatch({ type: "authorization.decide", id: item.id, status: "approved", note })}>
                Approve
              </Button>
              <Button type="button" tone="crimson" onClick={() => dispatch({ type: "authorization.decide", id: item.id, status: "rejected", note })}>
                Reject
              </Button>
              <Button type="button" tone="ghost" onClick={() => dispatch({ type: "authorization.decide", id: item.id, status: "revision_requested", note })}>
                Request revision
              </Button>
            </div>
          </Glass>
        );
      })}

      {pending.length === 0 ? <p className="text-sm muted">No authorizations are waiting.</p> : null}

      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Audit log</p>
        {state.audit.map((entry) => (
          <p key={entry.id} className="text-sm muted">
            {entry.action}: {entry.detail}
          </p>
        ))}
        {decided.map((item) => (
          <p key={item.id} className="text-sm">
            {item.title} — {titleCaseStatus(item.status)}
          </p>
        ))}
      </Glass>
    </div>
  );
}
