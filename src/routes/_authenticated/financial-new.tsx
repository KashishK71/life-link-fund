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
import { AID_CATEGORIES } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/financial-new")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Request financial help — Livora" },
      { name: "description", content: "Ask for financial support for medical treatment. Reviewed before publishing." },
      { property: "og:title", content: "Request financial help — Livora" },
      { property: "og:description", content: "Ask for help with medical costs." },
    ],
  }),
  component: FinancialForm,
});

const schema = z.object({
  title: z.string().trim().min(5, "Title is too short").max(120),
  patient_name: z.string().trim().min(2, "Patient name is required").max(100),
  amount_needed: z.coerce.number().positive("Enter an amount").max(100000000),
  category: z.string().min(1),
  hospital: z.string().trim().min(2, "Hospital is required").max(120),
  state: z.string().trim().min(2, "State is required").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  money_use: z.string().trim().min(10).max(2000),
  urgency: z.string(),
  story: z.string().trim().min(30, "Please describe the situation (30+ characters)").max(3000),
});

function FinancialForm() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) { toast.error(p.error.issues[0]?.message ?? "Invalid input"); return; }
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setBusy(false); toast.error("Please sign in again"); return; }
    const file = new FormData(e.currentTarget).get("document");
    const { data: inserted, error } = await supabase.from("financial_requests").insert({ ...p.data, user_id: u.user.id }).select("id").single();
    if (!error && inserted && file instanceof File && file.size) {
      try { await uploadDocument(file, u.user.id, inserted.id, "financial"); } catch (err) { setBusy(false); toast.error(err instanceof Error ? err.message : "Upload failed. Add the document from your dashboard."); navigate({to:"/dashboard"}); return; }
    }
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Submitted — our team will verify and publish it.");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <p className="eyebrow">Financial help</p>
      <h1 className="mt-2 text-3xl font-bold">{t("Ask for financial help")}</h1>
      <p className="mt-2 text-muted-foreground">Tell supporters what you need. Upload a hospital estimate for private administrator review.</p>
      <BeforeStart financial />
      <form onSubmit={submit} className="mt-8 grid gap-5 border-t pt-6 md:grid-cols-2">
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="title">{t("Title")}</Label><Input id="title" name="title" placeholder="Help my father get a kidney transplant" required /></div>
        <div className="space-y-1.5"><Label htmlFor="patient_name">{t("Patient name")}</Label><Input id="patient_name" name="patient_name" required /></div>
        <div className="space-y-1.5"><Label htmlFor="amount_needed">{t("Amount needed (₹)")}</Label><Input id="amount_needed" name="amount_needed" type="number" min={1} required /></div>
        <div className="space-y-1.5"><Label>{t("Category")}</Label>
          <select name="category" className="field">{AID_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="space-y-1.5"><Label htmlFor="city">{t("City")}</Label><Input id="city" name="city" required /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="hospital">{t("Hospital")}</Label><Input id="hospital" name="hospital" required /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="story">{t("Your situation")}</Label>
          <Textarea id="story" name="story" rows={6} maxLength={3000} required placeholder="Diagnosis, treatment plan, costs so far, why you need support…" /></div>
        <div className="space-y-1.5"><Label htmlFor="state">{t("State")}</Label><Input id="state" name="state" required /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="document">{t("Hospital document")}</Label><Input id="document" name="document" type="file" accept="application/pdf,image/jpeg,image/png" required /><p className="text-xs text-muted-foreground">PDF, JPG or PNG · up to 10 MB · private to you and reviewers</p></div>
<div className="space-y-1.5 md:col-span-2"><Label htmlFor="money_use">{t("How your money is used")}</Label><Textarea id="money_use" name="money_use" minLength={10} required /></div><div className="space-y-1.5"><Label>{t("Urgency")}</Label><select name="urgency" className="field"><option value="normal">{t("Low")}</option><option value="urgent">{t("Medium")}</option><option value="critical">{t("Urgent")}</option></select></div>
        <Button type="submit" disabled={busy} className="md:col-span-2">{busy ? t("Submitting…") : t("Submit for review")}</Button>
      </form>
    </div>
  );
}
