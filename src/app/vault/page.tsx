"use client";

import { useMemo, useState } from "react";
import { Button, Field, Glass } from "@/components/ui";
import { nowIso, uid } from "@/lib/format";
import { useSovereign } from "@/lib/store";

export default function VaultPage() {
  const { state, dispatch } = useSovereign();
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Procedures");
  const documents = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return state.documents;
    return state.documents.filter((document) => `${document.title} ${document.body} ${document.tags.join(" ")}`.toLowerCase().includes(needle));
  }, [query, state.documents]);

  function store() {
    if (!title.trim() || !body.trim()) return;
    dispatch({
      type: "document.add",
      document: {
        id: uid("doc"),
        businessId: null,
        title: title.trim(),
        category,
        tags: ["local"],
        body: body.trim(),
        version: 1,
        origin: "local",
        updatedAt: nowIso(),
      },
    });
    setTitle("");
    setBody("");
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Vault</p>
        <h1 className="text-2xl">Knowledge vault</h1>
        <p className="text-sm muted">Documents stay on this device in Phase 1. Business isolation and employee retrieval will be enforced by the server in Phase 2.</p>
      </Glass>
      <input className="field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" />
      <Glass className="grid gap-3">
        <Field label="Title">
          <input className="field" value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Category">
          <input className="field" value={category} onChange={(event) => setCategory(event.target.value)} />
        </Field>
        <Field label="Body">
          <textarea className="field min-h-28" value={body} onChange={(event) => setBody(event.target.value)} />
        </Field>
        <Button type="button" onClick={store}>
          Store document
        </Button>
      </Glass>
      {documents.map((document) => (
        <Glass key={document.id} className="grid gap-2">
          <p>{document.title}</p>
          <p className="text-sm champagne">
            {document.category} · v{document.version} · {document.origin}
          </p>
          <p className="text-sm leading-6 muted">{document.body}</p>
        </Glass>
      ))}
    </div>
  );
}
