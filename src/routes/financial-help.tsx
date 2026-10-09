import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { inr } from "@/lib/constants";

export const Route = createFileRoute("/financial-help")({
  head: () => ({
    meta: [
      { title: "Medical financial help — Livora" },
      { name: "description", content: "Verified requests from patients who need financial support for surgery, transplants and treatment." },
      { property: "og:title", content: "Medical financial help — Livora" },
      { property: "og:description", content: "Support verified patients with treatment costs." },
    ],
  }),
  component: FinancialPage,
});

function FinancialPage() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["public-financial"],
    queryFn: async () => {
      const { data, error } = await supabase.from("financial_requests")
        .select("id, title, patient_name, amount_needed, category, hospital, city, story, status, created_at")
        .in("status", ["approved", "fulfilled"]).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Financial help</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Help someone afford treatment</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">Each request is checked against hospital documents before it appears here.</p>
        </div>
        <Button asChild><Link to="/financial-new">Ask for financial help</Link></Button>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {!isLoading && data.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No verified requests right now.</div>
        )}
        {data.map((r) => (
          <article key={r.id} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{r.category}</span>
              {r.status === "fulfilled" && <StatusBadge value="fulfilled" />}
            </div>
            <h3 className="mt-4 text-xl font-semibold">{r.title}</h3>
            <p className="text-sm text-muted-foreground">For {r.patient_name}</p>
            <p className="mt-3 line-clamp-4 flex-1 text-sm text-muted-foreground">{r.story}</p>
            <div className="mt-5 flex items-end justify-between border-t pt-4">
              <div className="space-y-1 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4" />{r.city}</p>
                {r.hospital && <p className="flex items-center gap-2"><Building2 className="h-4 w-4" />{r.hospital}</p>}
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Needed</p>
                <p className="font-display text-xl font-bold text-primary">{inr(Number(r.amount_needed))}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
