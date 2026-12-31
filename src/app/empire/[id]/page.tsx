"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Badge, Button, Field, Glass } from "@/components/ui";
import { money, nowIso } from "@/lib/format";
import { useSovereign } from "@/lib/store";

export default function BusinessPage() {
  const params = useParams<{ id: string }>();
  const { state, dispatch } = useSovereign();
  const business = state.businesses.find((item) => item.id === params.id);
  const [goal, setGoal] = useState("");
  const [product, setProduct] = useState("");

  if (!business) {
    return (
      <Glass>
        <p>That business workspace was not found.</p>
        <Link href="/empire" className="champagne">
          Return to Empire
        </Link>
      </Glass>
    );
  }

  const current = business;
  const personnel = state.personnel.filter((person) => person.businessId === current.id);
  const missions = state.missions.filter((mission) => mission.businessId === current.id);
  const documents = state.documents.filter((document) => document.businessId === current.id);

  function save(patch: Partial<typeof current>) {
    dispatch({ type: "business.upsert", business: { ...current, ...patch, updatedAt: nowIso() } });
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-3">
        <div className="flex items-center justify-between">
          <p className="display text-xs gold-text">Business workspace</p>
          <Badge tone={business.origin === "demonstration" ? "crimson" : "gold"}>{business.origin}</Badge>
        </div>
        <Field label="Name">
          <input className="field" defaultValue={business.name} onBlur={(event) => save({ name: event.target.value })} />
        </Field>
        <Field label="Description">
          <textarea className="field" defaultValue={business.description} onBlur={(event) => save({ description: event.target.value })} />
        </Field>
        <p className="text-sm">
          Revenue {money(business.revenue)} · Expenses {money(business.expenses)} · Net {money(business.revenue - business.expenses)}
        </p>
        {business.status === "active" ? (
          <Button type="button" tone="crimson" onClick={() => dispatch({ type: "business.archive", id: business.id })}>
            Archive business
          </Button>
        ) : (
          <p className="text-sm muted">This workspace is archived.</p>
        )}
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Goals</p>
        {business.goals.map((item) => (
          <p key={item} className="text-sm">
            {item}
          </p>
        ))}
        <Field label="Add goal">
          <input className="field" value={goal} onChange={(event) => setGoal(event.target.value)} />
        </Field>
        <Button
          type="button"
          tone="ghost"
          onClick={() => {
            if (!goal.trim()) return;
            save({ goals: [...business.goals, goal.trim()] });
            setGoal("");
          }}
        >
          Add goal
        </Button>
      </Glass>

      <Glass className="grid gap-3">
        <p className="display text-xs gold-text">Products and services</p>
        {business.products.map((item) => (
          <p key={item} className="text-sm">
            {item}
          </p>
        ))}
        <Field label="Add product or service">
          <input className="field" value={product} onChange={(event) => setProduct(event.target.value)} />
        </Field>
        <Button
          type="button"
          tone="ghost"
          onClick={() => {
            if (!product.trim()) return;
            save({ products: [...business.products, product.trim()] });
            setProduct("");
          }}
        >
          Add offering
        </Button>
      </Glass>

      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Departments</p>
        <div className="flex flex-wrap gap-2">
          {state.departments.map((department) => {
            const assigned = business.departmentIds.includes(department.id);
            return (
              <button
                key={department.id}
                type="button"
                className={`btn ${assigned ? "btn-gold" : "btn-ghost"}`}
                onClick={() =>
                  save({
                    departmentIds: assigned
                      ? business.departmentIds.filter((id) => id !== department.id)
                      : [...business.departmentIds, department.id],
                  })
                }
              >
                {department.name}
              </button>
            );
          })}
        </div>
      </Glass>

      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Assigned personnel</p>
        {personnel.map((person) => (
          <Link key={person.id} href={`/personnel/${person.id}`} className="text-sm champagne">
            {person.name} · {person.title} · profile only
          </Link>
        ))}
        {personnel.length === 0 ? <p className="text-sm muted">No personnel assigned.</p> : null}
      </Glass>

      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Missions</p>
        {missions.map((mission) => (
          <Link key={mission.id} href={`/missions/${mission.id}`} className="text-sm champagne">
            {mission.title}
          </Link>
        ))}
      </Glass>

      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Documents</p>
        {documents.map((document) => (
          <p key={document.id} className="text-sm">
            {document.title}
          </p>
        ))}
        <p className="text-sm muted">Customers, leads, milestones, and custom workflows are reserved for later phases. This workspace stores the records you enter locally.</p>
      </Glass>
    </div>
  );
}
