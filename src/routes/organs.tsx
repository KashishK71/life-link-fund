import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Building2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { ORGANS } from "@/lib/constants";
import { OrganNotice, VerificationHelp } from "@/components/TrustGuide";
import { VerifiedBadge, VerifiedDetails, ReportRequest } from "@/components/RequestTools";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/organs")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Organ donors & requests — Livora" },
      { name: "description", content: "Browse verified organ donor pledges and organ requests from patients and hospitals." },
      { property: "og:title", content: "Organ donors & requests — Livora" },
      { property: "og:description", content: "Verified organ donor pledges and patient requests." },
    ],
  }),
  component: OrgansPage,
});

function OrgansPage() {
  const [kind, setKind] = useState<"request" | "donate">("request");
  const [search,setSearch] = useState("");
  const [location,setLocation] = useState("");
  const [urgency,setUrgency] = useState("");
  const [organ, setOrgan] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();
  const [starting, setStarting] = useState<string | null>(null);
  const { data = [], isLoading } = useQuery({
    queryKey: ["public-organs", kind, organ],
    queryFn: async () => {
      let q = supabase.from("organ_listings").select("id, user_id, kind, organ, blood_group, city, hospital, urgency, details, status, created_at, state, verified_at, updated_at")
        .in("status", ["approved"]).eq("kind", kind).order("created_at", { ascending: false });
      if (organ) q = q.eq("organ", organ);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  const visible = data.filter(l=>`${l.organ} ${l.details || ""} ${l.hospital || ""}`.toLowerCase().includes(search.toLowerCase()) && `${l.city} ${l.state}`.toLowerCase().includes(location.toLowerCase()) && (!urgency || l.urgency===urgency));

  async function startChat(listingId: string, ownerId: string) {
    if (!user) { navigate({ to: "/auth" }); return; }
    setStarting(listingId);
    const { data: existing } = await supabase
      .from("conversations").select("id")
      .eq("listing_id", listingId).eq("requester_id", user.id).maybeSingle();
    let cid = existing?.id;
    if (!cid) {
      const { data, error } = await supabase
        .from("conversations").insert({ listing_id: listingId, owner_id: ownerId, requester_id: user.id })
        .select("id").single();
      if (error) { setStarting(null); toast.error(error.message); return; }
      cid = data.id;
    }
    setStarting(null);
    navigate({ to: "/messages", search: { c: cid } });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Organ donation</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Donor pledges & organ support</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">Browse approved awareness requests and pledges. Chat is for support only, not medical matching or arranging organ transfers.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild><Link to="/organ-new" search={{ kind: "donate" }}>Pledge to donate</Link></Button>
          <Button asChild><Link to="/organ-new" search={{ kind: "request" }}>Request support</Link></Button>
        </div>
      </div>

      <OrganNotice /><VerificationHelp />
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border bg-card p-1">
          {(["request", "donate"] as const).map((k) => (
            <Button variant="ghost" key={k} onClick={() => setKind(k)} className={cn("rounded-md px-4 py-1.5 text-sm font-semibold", kind === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {k === "request" ? "Requests" : "Donors"}
            </Button>
          ))}
        </div>
        <select aria-label="Organ type" className="field max-w-48" value={organ} onChange={(e) => setOrgan(e.target.value)}>
          <option value="">All organs</option>
          {ORGANS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3"><Input aria-label="Search listings" placeholder="Search listings" value={search} onChange={e=>setSearch(e.target.value)} /><Input aria-label="City or state" placeholder="City or state" value={location} onChange={e=>setLocation(e.target.value)} /><select aria-label="Urgency filter" className="field" value={urgency} onChange={e=>setUrgency(e.target.value)}><option value="">All urgency levels</option><option value="normal">Low</option><option value="urgent">Medium</option><option value="critical">Urgent</option></select></div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {!isLoading && visible.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No approved listings match right now. Submissions appear only after administrator review. <p className="mt-3"><Link to="/organ-new" search={{kind}} className="underline text-primary">{kind === "donate" ? "Make a pledge" : "Raise awareness for an organ need"}</Link> · <Link to="/faq" className="underline">Learn what happens next</Link> · <Link to="/contact" className="underline">Get help</Link></p></div>
        )}
        {visible.map((l) => (
          <article key={l.id} className="rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/10 font-display text-lg font-bold text-accent">{l.blood_group}</span>
              <div className="flex flex-wrap gap-2"><VerifiedBadge />{kind === "request" && <StatusBadge value={l.urgency === "critical" ? "urgent" : l.urgency === "urgent" ? "medium" : "low"} />}{l.status === "fulfilled" && <StatusBadge value="fulfilled" />}</div>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{l.organ} {kind === "request" ? "needed" : "donor"}</h3>
            {l.details && <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{l.details}</p>}
            <div className="mt-4 space-y-1 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4" />{l.city}</p>
              {l.hospital && <p className="flex items-center gap-2"><Building2 className="h-4 w-4" />{l.hospital}</p>}
            </div>
            <VerifiedDetails {...l} /><Button asChild variant="link" className="px-0"><Link to="/organs/$id" params={{id:l.id}}>View details</Link></Button><ReportRequest id={l.id} type="organ" />
            {(!user || user.id !== l.user_id) && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full"
                disabled={starting === l.id}
                onClick={() => startChat(l.id, l.user_id)}
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                {starting === l.id ? "Opening…" : user ? "Message" : "Sign in to message"}
              </Button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
