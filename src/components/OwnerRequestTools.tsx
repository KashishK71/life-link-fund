import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/language";
import { uploadDocument } from "@/lib/documents";
import { dateLabel } from "@/lib/trust";

type RequestType = "organ" | "financial";

export function OwnerRequestTools({ id, type, userId }: { id: string; type: RequestType; userId: string }) {
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState("");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["owner-review", type, id],
    queryFn: async () => {
      const [reviews, documents] = await Promise.all([
        supabase.from("request_reviews").select("*").eq("request_id", id).eq("request_type", type).order("created_at", { ascending: false }),
        supabase.from("request_documents").select("*").eq("request_id", id).eq("request_type", type),
      ]);
      if (reviews.error) throw reviews.error;
      if (documents.error) throw documents.error;
      return { reviews: reviews.data, documents: documents.data };
    },
  });
  const latestReview = data?.reviews[0];

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["owner-review", type, id] }),
      queryClient.invalidateQueries({ queryKey: ["my-dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-queue"] }),
    ]);
  }

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("document");
    if (!(file instanceof File) || file.size === 0) return;
    setBusy(true);
    try {
      await uploadDocument(file, userId, id, type);
      toast.success(t("Document added for review"));
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ["owner-review", type, id] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Upload failed"));
    } finally {
      setBusy(false);
    }
  }

  async function sendReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = reply.trim();
    if (!message) return;
    setBusy(true);
    const { error } = await supabase.from("request_reviews").insert({
      request_id: id,
      request_type: type,
      owner_id: userId,
      action: "requester_reply",
      reason: message,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setReply("");
    toast.success(t("Your response sent"));
    await refresh();
  }

  const locale = language === "hi" ? "hi-IN" : "en-IN";

  return (
    <div className="mt-3 space-y-3 text-sm">
      {isLoading && <p role="status" className="text-muted-foreground">{t("Loading…")}</p>}
      {isError && <p role="alert" className="text-destructive">{t("Unable to load your review history.")}</p>}
      {data && data.reviews.length > 0 && (
        <section aria-label={t("Review history")}>
          <h3 className="font-semibold">{t("Review history")}</h3>
          <ol className="mt-2 space-y-2">
            {data.reviews.map((review) => (
              <li key={review.id} className="border-l-2 border-border pl-3">
                <StatusBadge value={review.action} />
                <p className="mt-1 whitespace-pre-wrap">{review.reason || t("Your submission has not received a review update yet.")}</p>
                <p className="mt-1 text-xs text-muted-foreground">{dateLabel(review.created_at, locale)}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {data?.reviews.length === 0 && <p className="text-muted-foreground">{t("No review updates yet.")}</p>}
      {latestReview?.action === "more_info" && (
        <form onSubmit={sendReply} className="space-y-2 border-l-2 border-primary pl-3">
          <Label htmlFor={`review-reply-${type}-${id}`}>{t("Respond to the reviewer")}</Label>
          <Textarea
            id={`review-reply-${type}-${id}`}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            maxLength={2000}
            required
          />
          <Button type="submit" disabled={busy}>{t("Send information")}</Button>
        </form>
      )}
      {data?.documents.map((document) => (
        <p key={document.id} className="text-muted-foreground">{t("Private document")}: {document.name}</p>
      ))}
      <form onSubmit={upload} className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Label htmlFor={`request-document-${type}-${id}`}>{t("Add supporting document")}</Label>
          <Input id={`request-document-${type}-${id}`} name="document" type="file" accept="application/pdf,image/jpeg,image/png" required />
        </div>
        <Button type="submit" variant="outline" disabled={busy}>{t("Upload")}</Button>
      </form>
    </div>
  );
}

export function Notifications() {
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["notifications"],
    refetchInterval: 30000,
    queryFn: async () => {
      const { data, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
  });

  async function markRead(id: string) {
    const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <section className="mt-10 border-t pt-6" aria-labelledby="notifications-heading">
      <h2 id="notifications-heading" className="text-xl font-semibold">{t("Notifications")}</h2>
      {isLoading && <p role="status" className="mt-3 text-sm text-muted-foreground">{t("Loading…")}</p>}
      {isError && <p role="alert" className="mt-3 text-sm text-destructive">{t("Unable to load notifications.")}</p>}
      {!isLoading && !isError && data.length === 0 && <p className="mt-3 text-muted-foreground">{t("No notifications yet. Review decisions and new messages will appear here.")}</p>}
      <ul>
        {data.map((notification) => (
          <li key={notification.id} className="flex flex-wrap justify-between gap-3 border-b py-4">
            <div>
              <p className="font-semibold">{t(notification.title)}</p>
              <p className="text-sm">{t(notification.body)}</p>
              <p className="text-xs text-muted-foreground">{dateLabel(notification.created_at, language === "hi" ? "hi-IN" : "en-IN")}</p>
            </div>
            {!notification.read_at && <Button variant="ghost" onClick={() => markRead(notification.id)}>{t("Mark read")}</Button>}
          </li>
        ))}
      </ul>
    </section>
  );
}