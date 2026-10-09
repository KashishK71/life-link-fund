import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
  city: z.string().trim().min(2, "City is required").max(80),
  story: z.string().trim().min(30, "Please describe the situation (30+ characters)").max(3000),
});

function FinancialForm() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) { toast.error(p.error.issues[0]?.message ?? "Invalid input"); return; }
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("financial_requests").insert({ ...p.data, user_id: u.user!.id });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Submitted — our team will verify and publish it.");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <p className="eyebrow">Financial help</p>
      <h1 className="mt-2 text-3xl font-bold">Ask for financial help</h1>
      <p className="mt-2 text-muted-foreground">Tell supporters what you need. We may contact you for hospital estimates before approving.</p>
      <form onSubmit={submit} className="mt-8 grid gap-5 rounded-2xl border bg-card p-6 shadow-soft md:grid-cols-2">
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="title">Title</Label><Input id="title" name="title" placeholder="Help my father get a kidney transplant" required /></div>
        <div className="space-y-1.5"><Label htmlFor="patient_name">Patient name</Label><Input id="patient_name" name="patient_name" required /></div>
        <div className="space-y-1.5"><Label htmlFor="amount_needed">Amount needed (₹)</Label><Input id="amount_needed" name="amount_needed" type="number" min={1} required /></div>
        <div className="space-y-1.5"><Label>Category</Label>
          <select name="category" className="field">{AID_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="space-y-1.5"><Label htmlFor="city">City</Label><Input id="city" name="city" required /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="hospital">Hospital</Label><Input id="hospital" name="hospital" required /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="story">Your situation</Label>
          <Textarea id="story" name="story" rows={6} maxLength={3000} required placeholder="Diagnosis, treatment plan, costs so far, why you need support…" /></div>
        <Button type="submit" disabled={busy} className="md:col-span-2">{busy ? "Submitting…" : "Submit for review"}</Button>
      </form>
    </div>
  );
}
