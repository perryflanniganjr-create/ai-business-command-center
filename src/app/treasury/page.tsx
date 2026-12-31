"use client";

import { useState } from "react";
import { Button, Field, Glass } from "@/components/ui";
import { money, uid } from "@/lib/format";
import { useSovereign } from "@/lib/store";

export default function TreasuryPage() {
  const { state, dispatch } = useSovereign();
  const [businessId, setBusinessId] = useState(state.businesses[0]?.id ?? "");
  const [kind, setKind] = useState<"revenue" | "expense">("expense");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const active = state.businesses.filter((business) => business.status === "active");
  const revenue = active.reduce((sum, business) => sum + business.revenue, 0);
  const expenses = active.reduce((sum, business) => sum + business.expenses, 0);

  function record() {
    const value = Number(amount);
    if (!businessId || !label.trim() || !Number.isFinite(value) || value <= 0) return;
    dispatch({
      type: "transaction.add",
      transaction: {
        id: uid("txn"),
        businessId,
        kind,
        label: label.trim(),
        amount: value,
        date: new Date().toISOString().slice(0, 10),
        origin: "local",
      },
    });
    setLabel("");
    setAmount("");
  }

  return (
    <div className="grid gap-4 pb-6">
      <Glass className="grid gap-2">
        <p className="display text-xs gold-text">Treasury</p>
        <h1 className="text-2xl">Financial management</h1>
        <p className="text-sm muted">Figures are entered manually. No bank, card, or payment service is connected. Transfers and purchases cannot run from this screen.</p>
      </Glass>
      <div className="grid grid-cols-3 gap-2">
        <Glass>
          <p className="display text-[0.6rem] gold-text">Revenue</p>
          <p>{money(revenue)}</p>
        </Glass>
        <Glass>
          <p className="display text-[0.6rem] gold-text">Expenses</p>
          <p>{money(expenses)}</p>
        </Glass>
        <Glass>
          <p className="display text-[0.6rem] gold-text">Net</p>
          <p>{money(revenue - expenses)}</p>
        </Glass>
      </div>
      <Glass className="grid gap-3">
        <Field label="Business">
          <select className="field" value={businessId} onChange={(event) => setBusinessId(event.target.value)}>
            {state.businesses.map((business) => (
              <option key={business.id} value={business.id}>
                {business.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Type">
          <select className="field" value={kind} onChange={(event) => setKind(event.target.value as "revenue" | "expense")}>
            <option value="revenue">Revenue</option>
            <option value="expense">Expense</option>
          </select>
        </Field>
        <Field label="Label">
          <input className="field" value={label} onChange={(event) => setLabel(event.target.value)} />
        </Field>
        <Field label="Amount">
          <input className="field" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </Field>
        <Button type="button" onClick={record}>
          Record entry
        </Button>
      </Glass>
      {state.transactions.map((transaction) => {
        const business = state.businesses.find((item) => item.id === transaction.businessId);
        return (
          <Glass key={transaction.id}>
            <p className="text-sm">
              {transaction.kind} · {money(transaction.amount)}
            </p>
            <p className="text-sm muted">
              {transaction.label} · {business?.name} · {transaction.date} · {transaction.origin}
            </p>
          </Glass>
        );
      })}
    </div>
  );
}
