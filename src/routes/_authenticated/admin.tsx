import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { inr } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Review queue — Livora admin" },
      { name: "description", content: "Approve or reject organ and financial help submissions." },
      { property: "og:title", content: "Review queue — Livora admin" },
      { property: "og:description", content: "Moderation for Livora." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

type Status = "approved" | "rejected" | "fulfilled";

function Admin() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-queue"],
    enabled: isAdmin,
    queryFn: async () => {
      const [o, f] = await Promise.all([
        supabase.from("organ_listings").select("*").order("created_at", { ascending: false }),
        supabase.from("financial_requests").select("*").order("created_at", { ascending: false }),
      ]);
      return { organs: o.data ?? [], financial: f.data ?? [] };
    },
  });

  async function setStatus(table: "organ_listings" | "financial_requests", id: string, status: Status) {
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(`Marked ${status}`);
    qc.invalidateQueries({ queryKey: ["admin-queue"] });
  }

  if (!isAdmin) return <p className="mx-auto max-w-6xl px-4 py-14 text-muted-foreground">You don't have access to this page.</p>;

  const Actions = ({ table, id, status }: { table: "organ_listings" | "financial_requests"; id: string; status: string }) => (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge value={status} />
      {status !== "approved" && <Button size="sm" onClick={() => setStatus(table, id, "approved")}>Approve</Button>}
      {status !== "rejected" && <Button size="sm" variant="outline" onClick={() => setStatus(table, id, "rejected")}>Reject</Button>}
      {status === "approved" && <Button size="sm" variant="ghost" onClick={() => setStatus(table, id, "fulfilled")}>Mark fulfilled</Button>}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-2 text-3xl font-bold">Review queue</h1>
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Organ listings</h2>
        <div className="mt-3 divide-y rounded-2xl border bg-card">
          {data?.organs.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nothing to review.</p>}
          {data?.organs.map((o) => (
            <div key={o.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
              <div className="max-w-xl">
                <p className="font-medium">{o.kind === "donate" ? "Pledge" : "Request"} · {o.organ} · {o.blood_group} · <span className="capitalize">{o.urgency}</span></p>
                <p className="text-xs text-muted-foreground">{o.city}{o.hospital ? ` · ${o.hospital}` : ""}</p>
                {o.details && <p className="mt-1 text-sm text-muted-foreground">{o.details}</p>}
              </div>
              <Actions table="organ_listings" id={o.id} status={o.status} />
            </div>
          ))}
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-lg font-semibold">Financial help requests</h2>
        <div className="mt-3 divide-y rounded-2xl border bg-card">
          {data?.financial.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nothing to review.</p>}
          {data?.financial.map((f) => (
            <div key={f.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
              <div className="max-w-xl">
                <p className="font-medium">{f.title} · {inr(Number(f.amount_needed))}</p>
                <p className="text-xs text-muted-foreground">{f.patient_name} · {f.category} · {f.hospital} · {f.city}</p>
                <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{f.story}</p>
              </div>
              <Actions table="financial_requests" id={f.id} status={f.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
