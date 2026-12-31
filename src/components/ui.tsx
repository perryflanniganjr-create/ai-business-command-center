import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Glass({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`glass rounded-3xl p-4 ${className}`}>{children}</section>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="display text-[0.68rem] gold-text">{children}</p>;
}

export function Badge({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "crimson" | "muted" }) {
  const color = tone === "crimson" ? "border-[#c1121f] text-[#f0d58c]" : tone === "muted" ? "border-white/15 text-white/70" : "border-[#d4af37]/50 text-[#f0d58c]";
  return <span className={`inline-flex rounded-full border px-2 py-1 text-[0.65rem] uppercase tracking-[0.12em] ${color}`}>{children}</span>;
}

export function Button({
  children,
  tone = "gold",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "gold" | "crimson" | "ghost" }) {
  const look = tone === "crimson" ? "btn-crimson" : tone === "ghost" ? "btn-ghost" : "btn-gold";
  return (
    <button className={`btn ${look} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="champagne">{label}</span>
      {children}
    </label>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="muted text-sm leading-6">{children}</p>;
}
