import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BeforeStart, OrganNotice } from "@/components/TrustGuide";
import { useLanguage } from "@/lib/language";
import { uploadDocument } from "@/lib/documents";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { BLOOD_GROUPS, ORGANS, URGENCY } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/organ-new")({
  validateSearch: (s: Record<string, unknown>) => ({ kind: s["kind"] === "donate" ? ("donate" as const) : ("request" as const) }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Organ pledge or request — Livora" },
      { name: "description", content: "Pledge to donate an organ or submit an organ request for review." },
      { property: "og:title", content: "Organ pledge or request — Livora" },
      { property: "og:description", content: "Submit an organ pledge or request." },
    ],
  }),
  component: OrganForm,
});

const schema = z.object({
  organ: z.string().min(1),
  blood_group: z.string().min(1),
  state: z.string().trim().min(2, "State is required").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  hospital: z.string().trim().max(120).optional(),
  urgency: z.string(),
  details: z.string().trim().max(1000).optional(),
});

function OrganForm() {
  const { kind } = Route.useSearch();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const isDonate = kind === "donate";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const p = schema.safeParse({ ...fd, urgency: fd["urgency"] ?? "normal", hospital: fd["hospital"] || undefined, details: fd["details"] || undefined });
    if (!p.success) { toast.error(p.error.issues[0]?.message ?? "Invalid input"); return; }
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setBusy(false); toast.error("Please sign in again"); return; }
    const file = new FormData(e.currentTarget).get("document");
    const { data: inserted, error } = await supabase.from("organ_listings").insert({ ...p.data, hospital: p.data.hospital ?? null, details: p.data.details ?? null, kind, user_id: u.user.id }).select("id").single();
    if (!error && inserted && file instanceof File && file.size) {
      try { await uploadDocument(file, u.user.id, inserted.id, "organ"); } catch (err) { setBusy(false); toast.error(err instanceof Error ? err.message : "Upload failed. Add the document from your dashboard."); navigate({to:"/dashboard"}); return; }
    }
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Submitted — our team will review it shortly.");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <p className="eyebrow">{isDonate ? "Donor pledge" : "Organ support"}</p>
      <h1 className="mt-2 text-3xl font-bold">{isDonate ? t("Pledge to donate") : t("Request support")}</h1>
      <p className="mt-2 text-muted-foreground">Reviewed by our team before it's published. Your contact details stay private.</p>
      <OrganNotice /><BeforeStart />
      <form onSubmit={submit} className="mt-8 grid gap-5 border-t pt-6 md:grid-cols-2">
        <div className="space-y-1.5"><Label>{t("Organ")}</Label>
          <select name="organ" className="field" required>{ORGANS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div className="space-y-1.5"><Label>{t("Blood group")}</Label>
          <select name="blood_group" className="field" required>{BLOOD_GROUPS.map((o) => <option key={o}>{o}</option>)}</select></div>
        <div className="space-y-1.5"><Label htmlFor="city">{t("City")}</Label><Input id="city" name="city" required /></div>
        <div className="space-y-1.5"><Label htmlFor="hospital">{isDonate ? "Preferred hospital (optional)" : "Hospital"}</Label><Input id="hospital" name="hospital" required={!isDonate} /></div>
        {!isDonate && (
          <div className="space-y-1.5 md:col-span-2"><Label>{t("Urgency")}</Label>
            <select name="urgency" className="field capitalize">{URGENCY.map((o) => <option key={o} value={o}>{o}</option>)}</select></div>
        )}
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="details">{t("Additional details")}</Label>
          <Textarea id="details" name="details" rows={4} maxLength={1000} placeholder={isDonate ? "Living or posthumous pledge, any medical notes…" : "Patient condition, doctor's notes…"} /></div>
        <p className="text-xs text-muted-foreground md:col-span-2">Organ trade is illegal. Requests offering or asking for payment will be rejected.</p>
        <div className="space-y-1.5"><Label htmlFor="state">{t("State")}</Label><Input id="state" name="state" required /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="document">{t("Hospital document")}</Label><Input id="document" name="document" type="file" accept="application/pdf,image/jpeg,image/png"  /><p className="text-xs text-muted-foreground">PDF, JPG or PNG · up to 10 MB · private to you and reviewers</p></div>
        <Button type="submit" disabled={busy} className="md:col-span-2">{busy ? t("Submitting…") : t("Submit for review")}</Button>
      </form>
    </div>
  );
}
