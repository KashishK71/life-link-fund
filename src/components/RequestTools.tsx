import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/language";
import { inr } from "@/lib/constants";
import { dateLabel, progressPercent } from "@/lib/trust";

export function VerifiedDetails({
  hospital,
  city,
  state,
  verified_at,
  updated_at,
}: {
  hospital: string | null;
  city: string;
  state: string;
  verified_at: string | null;
  updated_at: string;
}) {
  const { t, language } = useLanguage();
  const locale = language === "hi" ? "hi-IN" : "en-IN";
  return (
    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
      <p>{hospital || t("Hospital not provided")} · {city}{state && `, ${state}`}</p>
      <p>{t("Verified")}: {dateLabel(verified_at, locale)} · {t("Last updated")}: {dateLabel(updated_at, locale)}</p>
    </div>
  );
}

export function VerifiedBadge() {
  const { t } = useLanguage();
  return <span className="inline-flex items-center gap-1 rounded-md bg-success/15 px-2 py-1 text-xs font-semibold text-success">✓ {t("Verified")}</span>;
}

export function FundingProgress({ raised, target }: { raised: number; target: number }) {
  const { t } = useLanguage();
  return (
    <div className="mt-5">
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <span>{inr(raised)} {t("raised")}</span>
        <span>{t("Target")} {inr(target)}</span>
      </div>
      <progress
        className="mt-2 h-2 w-full accent-primary"
        aria-label={t("Funding progress")}
        value={progressPercent(raised, target)}
        max={100}
      />
      <p className="text-xs text-muted-foreground">{t("Recorded total · online contributions are not enabled")}</p>
    </div>
  );
}

const reportCategories = [
  "Fraud or misleading details",
  "Organ trade or payment offer",
  "Public contact or private information",
  "Unsafe medical claims",
  "Possible duplicate request",
  "Other",
] as const;

export function ReportRequest({ id, type }: { id: string; type: "organ" | "financial" }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState<string>(reportCategories[0]);
  const [details, setDetails] = useState("");

  async function sendReport() {
    if (!reason.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("request_reports").insert({
      request_id: id,
      request_type: type,
      reason,
      details: details.trim(),
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(t("Report sent to administrators"));
    setOpen(false);
    setConfirming(false);
    setDetails("");
    setReason(reportCategories[0]);
  }

  return (
    <Dialog open={open} onOpenChange={(next) => {
      setOpen(next);
      if (!next) setConfirming(false);
    }}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="mt-3">{t("Report this request")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t("Report this request")}</DialogTitle>
        <DialogDescription>{t("Reports are visible to you and administrators.")}</DialogDescription>
        {user ? (
          <form onSubmit={(event) => { event.preventDefault(); setConfirming(true); }} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor={`report-category-${id}`}>{t("Report category")}</Label>
              <select
                id={`report-category-${id}`}
                className="field"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
              >
                {reportCategories.map((category) => <option key={category} value={category}>{t(category)}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`report-details-${id}`}>{t("Details (optional)")}</Label>
              <Textarea id={`report-details-${id}`} value={details} onChange={(event) => setDetails(event.target.value)} maxLength={2000} />
            </div>
            {confirming ? (
              <div className="space-y-3 rounded-md border p-4">
                <p>{t("Confirm you want to send this report to Livora administrators.")}</p>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirming(false)}>{t("Cancel")}</Button>
                  <Button type="button" disabled={busy} onClick={sendReport}>{t("Confirm report")}</Button>
                </div>
              </div>
            ) : (
              <Button type="submit">{t("Review report")}</Button>
            )}
          </form>
        ) : (
          <Button asChild><Link to="/auth">{t("Sign in to report")}</Link></Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function RequestUpdates({ id, owner = false }: { id: string; owner?: boolean }) {
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["request-updates", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("request_updates").select("*").eq("request_id", id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function post(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("body") ?? "").trim();
    if (!body) return;
    setBusy(true);
    const { error } = await supabase.from("request_updates").insert({ request_id: id, body });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    form.reset();
    await queryClient.invalidateQueries({ queryKey: ["request-updates", id] });
  }

  return (
    <section className="mt-6 border-t pt-4" aria-labelledby={`request-updates-${id}`}>
      <h2 id={`request-updates-${id}`} className="font-semibold">{t("Progress update")}</h2>
      {owner && (
        <form onSubmit={post} className="mt-3 space-y-2">
          <Label htmlFor={`public-update-${id}`}>{t("Public progress update")}</Label>
          <Textarea id={`public-update-${id}`} name="body" required maxLength={2000} />
          <p className="text-xs text-muted-foreground">{t("No sensitive medical details or contact information.")}</p>
          <Button type="submit" disabled={busy}>{t("Post update")}</Button>
        </form>
      )}
      {isLoading && <p className="mt-2 text-sm text-muted-foreground" role="status">{t("Loading…")}</p>}
      {isError && <p className="mt-2 text-sm text-destructive" role="alert">{t("Unable to load updates.")}</p>}
      {!isLoading && !isError && data.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{t("No progress updates posted yet.")}</p>}
      <ul className="mt-2">
        {data.map((update) => (
          <li key={update.id} className="mt-3 border-b pb-3">
            <p className="whitespace-pre-wrap text-sm">{update.body}</p>
            <p className="mt-1 text-xs text-muted-foreground">{dateLabel(update.created_at, language === "hi" ? "hi-IN" : "en-IN")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}