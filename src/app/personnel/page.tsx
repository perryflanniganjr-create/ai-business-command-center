"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { nowIso, titleCaseStatus, uid } from "@/lib/format";
import { useSovereign } from "@/lib/store";
import type { Personnel } from "@/lib/types";

function PersonnelInner() {
  const params = useSearchParams();
  const { state, dispatch } = useSovereign();
  const [open, setOpen] = useState(params.get("create") === "1");
  const [name, setName] = useState("");
  const [title, setTitle] = useState(state.roles[0]?.title ?? "Executive Assistant");
  const [departmentId, setDepartmentId] = useState(state.departments[0]?.id ?? "exec");
  const [businessId, setBusinessId] = useState("");
  const [departmentName, setDepartmentName] = useState("");

  function create() {
    if (!name.trim()) return;
    const person: Personnel = {
      id: uid("per"),
      name: name.trim(),
      title,
      departmentId,
      businessId: businessId || null,
      status: "offline",
      operational: false,
      personality: "Professional and concise.",
      instructions: "Profile only until an AI provider and tools are authorized.",
      responsibilities: [],
      provider: "unassigned",
      permissions: ["read-assigned-business"],
      tools: [],
      spendingLimit: 0,
      approvalRequired: true,
      monthlyCost: 0,
      currentMissionId: null,
      origin: "local",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    dispatch({ type: "personnel.upsert", person });
    setName("");
    setOpen(false);
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Personnel</p>
        <h1 className="text-2xl">AI workforce profiles</h1>
        <p className="text-sm muted">These cards are configurable profiles. None is an operational agent connected to a model or tool.</p>
      </Glass>
      <Button type="button" onClick={() => setOpen((value) => !value)}>
        Create profile
      </Button>
      {open ? (
        <Glass className="grid gap-3">
          <Field label="Name">
            <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field label="Department">
            <select className="field" value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}>
              {state.departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Role template">
            <select className="field" value={title} onChange={(event) => setTitle(event.target.value)}>
              {state.roles
                .filter((role) => role.departmentId === departmentId)
                .map((role) => (
                  <option key={role.id} value={role.title}>
                    {role.title}
                  </option>
                ))}
            </select>
          </Field>
          <Field label="Business">
            <select className="field" value={businessId} onChange={(event) => setBusinessId(event.target.value)}>
              <option value="">Unassigned</option>
              {state.businesses
                .filter((business) => business.status === "active")
                .map((business) => (
                  <option key={business.id} value={business.id}>
                    {business.name}
                  </option>
                ))}
            </select>
          </Field>
          <Button type="button" onClick={create}>
            Record profile
          </Button>
        </Glass>
      ) : null}

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Add department</p>
        <input className="field" value={departmentName} onChange={(event) => setDepartmentName(event.target.value)} placeholder="Department name" />
        <Button
          type="button"
          tone="ghost"
          onClick={() => {
            if (!departmentName.trim()) return;
            dispatch({
              type: "department.add",
              department: { id: uid("dep"), name: departmentName.trim(), description: "Custom department.", custom: true },
            });
            setDepartmentName("");
          }}
        >
          Add department
        </Button>
      </Glass>

      {state.personnel.map((person) => {
        const department = state.departments.find((item) => item.id === person.departmentId);
        const business = state.businesses.find((item) => item.id === person.businessId);
        const mission = state.missions.find((item) => item.id === person.currentMissionId);
        return (
          <Link key={person.id} href={`/personnel/${person.id}`}>
            <Glass className="grid gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p>{person.name}</p>
                  <p className="text-sm champagne">{person.title}</p>
                </div>
                <Badge tone="crimson">Profile only</Badge>
              </div>
              <p className="text-sm muted">
                {department?.name ?? "No department"} · {business?.name ?? "Unassigned"} · {titleCaseStatus(person.status)}
              </p>
              <p className="text-sm">Mission: {mission?.title ?? "None"}</p>
            </Glass>
          </Link>
        );
      })}
    </div>
  );
}

export default function PersonnelPage() {
  return (
    <Suspense fallback={<p className="muted">Loading Personnel…</p>}>
      <PersonnelInner />
    </Suspense>
  );
}
