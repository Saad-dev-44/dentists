"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Tabs that keep every panel mounted (hidden) so all languages are submitted with the form. */
export function LangTabs({ tabs }: { tabs: { key: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]!.key);
  return (
    <section className="rounded-3xl border border-ink/[0.06] bg-white">
      <div className="flex gap-1 border-b border-ink/[0.06] p-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActive(t.key)}
            className={cn("rounded-xl px-4 py-2 text-sm font-semibold transition", active === t.key ? "bg-ink text-white" : "text-ink/50 hover:bg-ink/5")}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} className={cn("p-6", active !== t.key && "hidden")}>
          {t.content}
        </div>
      ))}
    </section>
  );
}
