"use client";

import { useState } from "react";
import { Button, Field, Glass } from "@/components/ui";
import { nowIso, uid } from "@/lib/format";
import { useSovereign } from "@/lib/store";

export default function DevelopmentPage() {
  const { state, dispatch } = useSovereign();
  const [name, setName] = useState("");
  const [kind, setKind] = useState("Web application");
  const [summary, setSummary] = useState("");

  function record() {
    if (!name.trim()) return;
    dispatch({
      type: "project.add",
      project: {
        id: uid("prj"),
        name: name.trim(),
        kind,
        businessId: null,
        status: "idea",
        summary: summary.trim() || "Application idea recorded locally.",
        origin: "local",
        createdAt: nowIso(),
      },
    });
    setName("");
    setSummary("");
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Development</p>
        <h1 className="text-2xl">Software development center</h1>
        <p className="text-sm muted">Ideas can be recorded here. GitHub, code generation, testing agents, and deployment are not connected. Nothing is published without your authorization.</p>
      </Glass>
      <Glass className="grid gap-3">
        <Field label="Application idea">
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Kind">
          <select className="field" value={kind} onChange={(event) => setKind(event.target.value)}>
            <option>Website</option>
            <option>Web application</option>
            <option>Mobile application</option>
            <option>Customer portal</option>
            <option>E-commerce</option>
            <option>Booking system</option>
            <option>Business dashboard</option>
            <option>AI agent</option>
            <option>Workflow automation</option>
          </select>
        </Field>
        <Field label="Summary">
          <textarea className="field" value={summary} onChange={(event) => setSummary(event.target.value)} />
        </Field>
        <Button type="button" onClick={record}>
          Record idea
        </Button>
      </Glass>
      {state.projects.map((project) => (
        <Glass key={project.id} className="grid gap-2">
          <p>{project.name}</p>
          <p className="text-sm champagne">{project.kind}</p>
          <p className="text-sm muted">{project.summary}</p>
          <p className="text-sm">Status: {project.status}. Repository and deployment services: not connected.</p>
        </Glass>
      ))}
    </div>
  );
}
