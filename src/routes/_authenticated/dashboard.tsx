import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { BLOOD_GROUPS, inr } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard — Livora" },
      { name: "description", content: "Manage your profile, pledges and requests." },
      { property: "og:title", content: "Your dashboard — Livora" },
      { property: "og:description", content: "Manage your Livora activity." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["my-dashboard"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const id = u.user!.id;
      const [p, o, f] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
        supabase.from("organ_listings").select("*").eq("user_id", id).order("created_at", { ascending: false }),
        supabase.from("financial_requests").select("*").eq("user_id", id).order("created_at", { ascending: false }),
      ]);
      return { id, email: u.user!.email, profile: p.data, organs: o.data ?? [], financial: f.data ?? [] };
    },
  });
  const [saving, setSaving] = useState(false);

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data) return;
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: (fd["full_name"] ?? "").trim().slice(0, 100), phone: (fd["phone"] ?? "").trim().slice(0, 20),
      city: (fd["city"] ?? "").trim().slice(0, 80), blood_group: fd["blood_group"] || null, updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile saved");
  }

  async function remove(table: "organ_listings" | "financial_requests", id: string) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["my-dashboard"] });
  }

  if (!data) return <p className="mx-auto max-w-6xl px-4 py-14 text-muted-foreground">Loading…</p>;
  const pr = data.profile;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-2 text-3xl font-bold">Hello{pr?.full_name ? `, ${pr.full_name}` : ""}</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link to="/organ-new" search={{ kind: "donate" }}>Pledge to donate</Link></Button>
        <Button variant="outline" asChild><Link to="/organ-new" search={{ kind: "request" }}>Request an organ</Link></Button>
        <Button variant="outline" asChild><Link to="/financial-new">Ask for financial help</Link></Button>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_2fr]">
        <form key={pr?.updated_at} onSubmit={saveProfile} className="h-fit space-y-4 rounded-2xl border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Your profile</h2>
          <p className="text-xs text-muted-foreground">{data.email} · never shown publicly</p>
          <div className="space-y-1.5"><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" defaultValue={pr?.full_name ?? ""} /></div>
          <div className="space-y-1.5"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" defaultValue={pr?.phone ?? ""} /></div>
          <div className="space-y-1.5"><Label htmlFor="city">City</Label><Input id="city" name="city" defaultValue={pr?.city ?? ""} /></div>
          <div className="space-y-1.5"><Label>Blood group</Label>
            <select name="blood_group" className="field" defaultValue={pr?.blood_group ?? ""}>
              <option value="">Not set</option>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
            </select></div>
          <Button type="submit" disabled={saving} className="w-full">{saving ? "Saving…" : "Save profile"}</Button>
        </form>

        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold">Organ pledges & requests</h2>
            <div className="mt-3 divide-y rounded-2xl border bg-card">
              {data.organs.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nothing yet.</p>}
              {data.organs.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-medium">{o.kind === "donate" ? "Pledge" : "Request"} · {o.organ} · {o.blood_group}</p>
                    <p className="text-xs text-muted-foreground">{o.city} · {new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3"><StatusBadge value={o.status} />
                    <Button variant="ghost" size="sm" onClick={() => remove("organ_listings", o.id)}>Withdraw</Button></div>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-lg font-semibold">Financial help requests</h2>
            <div className="mt-3 divide-y rounded-2xl border bg-card">
              {data.financial.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nothing yet.</p>}
              {data.financial.map((f) => (
                <div key={f.id} className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-medium">{f.title}</p>
                    <p className="text-xs text-muted-foreground">{inr(Number(f.amount_needed))} · {f.category}</p>
                  </div>
                  <div className="flex items-center gap-3"><StatusBadge value={f.status} />
                    <Button variant="ghost" size="sm" onClick={() => remove("financial_requests", f.id)}>Withdraw</Button></div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
