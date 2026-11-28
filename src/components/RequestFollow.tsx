import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/lib/language";

type RequestType = "organ" | "financial";

export function RequestFollow({ id, type }: { id: string; type: RequestType }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const queryKey = ["request-follow", user?.id, type, id];
  const { data: follow, isLoading, isError } = useQuery({
    queryKey,
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("request_follows")
        .select("id, notify_on_updates")
        .eq("user_id", user.id)
        .eq("request_id", id)
        .eq("request_type", type)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  async function refreshFollow() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      queryClient.invalidateQueries({ queryKey: ["followed-requests", user?.id] }),
    ]);
  }

  async function toggleFollow() {
    if (!user) return;
    setSaving(true);
    try {
      const result = follow
        ? await supabase.from("request_follows").delete().eq("id", follow.id)
        : await supabase.from("request_follows").insert({
            user_id: user.id,
            request_id: id,
            request_type: type,
            notify_on_updates: false,
          });
      if (result.error) {
        toast.error(t("Unable to update your followed requests."));
        return;
      }
      await refreshFollow();
    } finally {
      setSaving(false);
    }
  }

  async function setNotifications(enabled: boolean) {
    if (!follow) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("request_follows")
        .update({ notify_on_updates: enabled })
        .eq("id", follow.id);
      if (error) {
        toast.error(t("Unable to save notification preference."));
        return;
      }
      await refreshFollow();
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <Button variant="outline" size="sm" asChild>
        <Link to="/auth">{t("Sign in to follow")}</Link>
      </Button>
    );
  }

  if (isError) {
    return <p role="alert" className="text-sm text-destructive">{t("Unable to load follow settings.")}</p>;
  }

  const switchId = `follow-notifications-${type}-${id}`;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button
        type="button"
        variant={follow ? "outline" : "secondary"}
        size="sm"
        disabled={isLoading || saving}
        aria-pressed={Boolean(follow)}
        onClick={toggleFollow}
      >
        {isLoading ? t("Loading…") : follow ? t("Unfollow request") : t("Follow request")}
      </Button>
      {follow && (
        <div className="flex min-h-11 items-center gap-2">
          <Switch
            id={switchId}
            checked={follow.notify_on_updates}
            disabled={saving}
            onCheckedChange={setNotifications}
            aria-label={t("Notify me about updates to this request")}
          />
          <Label htmlFor={switchId} className="cursor-pointer text-sm">
            {t("Notify me about updates")}
          </Label>
        </div>
      )}
    </div>
  );
}

export function FollowedRequests() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["followed-requests", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return [];
      const { data: follows, error } = await supabase
        .from("request_follows")
        .select("id, request_id, request_type, notify_on_updates")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;

      const organIds = follows.filter((row) => row.request_type === "organ").map((row) => row.request_id);
      const financialIds = follows.filter((row) => row.request_type === "financial").map((row) => row.request_id);
      const titles = new Map<string, string>();

      if (organIds.length > 0) {
        const { data: organs, error: organError } = await supabase
          .from("organ_listings")
          .select("id, organ, kind")
          .in("id", organIds);
        if (organError) throw organError;
        organs.forEach((row) => titles.set(`organ:${row.id}`, `${row.organ} · ${row.kind === "donate" ? t("Donor pledge") : t("Organ need")}`));
      }

      if (financialIds.length > 0) {
        const { data: financial, error: financialError } = await supabase
          .from("financial_requests")
          .select("id, title")
          .in("id", financialIds);
        if (financialError) throw financialError;
        financial.forEach((row) => titles.set(`financial:${row.id}`, row.title));
      }

      return follows.map((follow) => ({
        ...follow,
        title: titles.get(`${follow.request_type}:${follow.request_id}`) ?? t("Request no longer public"),
      }));
    },
  });

  return (
    <section className="mt-10 border-t pt-6" aria-labelledby="followed-requests-heading">
      <h2 id="followed-requests-heading" className="text-xl font-semibold">{t("Followed requests")}</h2>
      {isLoading && <p className="mt-3 text-sm text-muted-foreground" role="status">{t("Loading…")}</p>}
      {isError && <p className="mt-3 text-sm text-destructive" role="alert">{t("Unable to load followed requests.")}</p>}
      {!isLoading && !isError && data.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">{t("You are not following any requests yet.")}</p>
      )}
      <ul className="mt-3 divide-y">
        {data.map((follow) => (
          <li key={follow.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{follow.title}</p>
              {follow.request_type === "organ" ? (
                <Button variant="link" className="h-auto min-h-11 justify-start p-0" asChild>
                  <Link to="/organs/$id" params={{ id: follow.request_id }}>{t("View request")}</Link>
                </Button>
              ) : (
                <Button variant="link" className="h-auto min-h-11 justify-start p-0" asChild>
                  <Link to="/financial-help/$id" params={{ id: follow.request_id }}>{t("View request")}</Link>
                </Button>
              )}
            </div>
            <RequestFollow id={follow.request_id} type={follow.request_type} />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">{t("Follower identities are private. Notifications are in-app only.")}</p>
    </section>
  );
}