import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {useState} from "react";
import {Input} from "@/components/ui/input";
import {FundingNotice,VerificationHelp} from "@/components/TrustGuide";
import {VerifiedBadge,VerifiedDetails,FundingProgress,ReportRequest} from "@/components/RequestTools";
import { MapPin, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { inr } from "@/lib/constants";

export const Route = createFileRoute("/financial-help")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Medical financial help — Livora" },
      { name: "description", content: "Verified requests from patients who need financial support for surgery, transplants and treatment." },
      { property: "og:title", content: "Medical financial help — Livora" },
      { property: "og:description", content: "Support verified patients with treatment costs." },
    ],
  }),
  component: FinancialPage,
});

function FinancialPage() {
  const [search,setSearch]=useState("");
  const [location,setLocation]=useState("");
  const [urgency,setUrgency]=useState("");
  const { data = [], isLoading } = useQuery({
    queryKey: ["public-financial"],
    queryFn: async () => {
      const { data, error } = await supabase.from("financial_requests")
        .select("id, title, patient_name, amount_needed, category, hospital, city, story, status, created_at, state, urgency, verified_at, updated_at, amount_raised, money_use")
        .in("status", ["approved"]).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const visible=data.filter(r=>`${r.title} ${r.story} ${r.category}`.toLowerCase().includes(search.toLowerCase()) && `${r.city} ${r.state}`.toLowerCase().includes(location.toLowerCase()) && (!urgency || r.urgency===urgency));
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Financial help</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Help someone afford treatment</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">Approved requests for treatment support. Read the request and updates before deciding how to help.</p>
        </div>
        <Button asChild><Link to="/financial-new">Ask for financial help</Link></Button>
      </div>

      <VerificationHelp /><FundingNotice /><div className="mt-6 grid gap-3 sm:grid-cols-3"><Input aria-label="Search requests" placeholder="Search requests" value={search} onChange={e=>setSearch(e.target.value)}/><Input aria-label="City or state" placeholder="City or state" value={location} onChange={e=>setLocation(e.target.value)}/><select aria-label="Urgency filter" className="field" value={urgency} onChange={e=>setUrgency(e.target.value)}><option value="">All urgency levels</option><option value="normal">Low</option><option value="urgent">Medium</option><option value="critical">Urgent</option></select></div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {!isLoading && visible.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No approved requests match right now. Requests appear after review; no patient stories have been added as examples.<p className="mt-3"><Link to="/financial-new" className="underline text-primary">Ask for financial help</Link> · <Link to="/faq" className="underline">Learn about review</Link> · <Link to="/contact" className="underline">Get help</Link></p></div>
        )}
        {visible.map((r) => (
          <article key={r.id} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{r.category}</span>
              <VerifiedBadge />{r.urgency === "critical" && <StatusBadge value="urgent" />}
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
            <VerifiedDetails {...r}/><FundingProgress raised={Number(r.amount_raised)} target={Number(r.amount_needed)}/><Button variant="link" asChild className="mt-3 justify-start px-0"><Link to="/financial-help/$id" params={{id:r.id}}>View request & updates</Link></Button><ReportRequest id={r.id} type="financial" />
          </article>
        ))}
      </div>
    </div>
  );
}
