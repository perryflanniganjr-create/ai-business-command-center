"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { money, nowIso, uid } from "@/lib/format";
import { useSovereign } from "@/lib/store";
import type { Business } from "@/lib/types";

function EmpireInner() {
  const params = useSearchParams();
  const { state, dispatch } = useSovereign();
  const [open, setOpen] = useState(params.get("create") === "1");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const businesses = useMemo(
    () => state.businesses.filter((business) => (showArchived ? true : business.status === "active")),
    [showArchived, state.businesses],
  );

  function create() {
    if (!name.trim()) return;
    const business: Business = {
      id: uid("biz"),
      name: name.trim(),
      description: description.trim() || "Local business workspace.",
      status: "active",
      goals: [],
      departmentIds: [],
      products: [],
      logoMark: name.trim().slice(0, 2).toUpperCase(),
      revenue: 0,
      expenses: 0,
      origin: "local",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    dispatch({ type: "business.upsert", business });
    setName("");
    setDescription("");
    setOpen(false);
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Empire</p>
        <h1 className="text-2xl">Business workspaces</h1>
        <p className="text-sm muted">Each workspace keeps its own records on this device. Demonstration businesses are labeled.</p>
      </Glass>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" onClick={() => setOpen((value) => !value)}>
          Create business
        </Button>
        <Button type="button" tone="ghost" onClick={() => setShowArchived((value) => !value)}>
          {showArchived ? "Hide archived" : "Show archived"}
        </Button>
      </div>
      {open ? (
        <Glass className="grid gap-3">
          <Field label="Business name">
            <input className="field" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field label="Description">
            <textarea className="field" value={description} onChange={(event) => setDescription(event.target.value)} />
          </Field>
          <Button type="button" onClick={create}>
            Record business
          </Button>
        </Glass>
      ) : null}
      {businesses.map((business) => (
        <Link key={business.id} href={`/empire/${business.id}`}>
          <Glass className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-[#d4af37]/50 display text-xs gold-text">{business.logoMark}</span>
                <div>
                  <p>{business.name}</p>
                  <p className="text-sm muted">{business.description}</p>
                </div>
              </div>
              <Badge tone={business.origin === "demonstration" ? "crimson" : "gold"}>{business.origin}</Badge>
            </div>
            <p className="text-sm">
              Net {money(business.revenue - business.expenses)} · {business.status}
            </p>
          </Glass>
        </Link>
      ))}
    </div>
  );
}

export default function EmpirePage() {
  return (
    <Suspense fallback={<p className="muted">Loading Empire…</p>}>
      <EmpireInner />
    </Suspense>
  );
}
