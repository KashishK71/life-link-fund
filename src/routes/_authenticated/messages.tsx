import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Conversation = {
  id: string;
  owner_id: string;
  requester_id: string;
  created_at: string;
  organ_listings: { organ: string; blood_group: string; city: string; kind: "donate" | "request" } | null;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export const Route = createFileRoute("/_authenticated/messages")({
  validateSearch: (s: Record<string, unknown>) => ({ c: typeof s["c"] === "string" ? (s["c"] as string) : undefined }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Messages — Livora" },
      { name: "description", content: "Private conversations between donors and patients." },
      { property: "og:title", content: "Messages — Livora" },
      { property: "og:description", content: "Private conversations between donors and patients." },
    ],
  }),
  component: MessagesPage,
});

function convoTitle(c: Conversation, myId: string) {
  const l = c.organ_listings;
  const iAmOwner = c.owner_id === myId;
  const otherRole = l ? (l.kind === "donate" ? (iAmOwner ? "Patient" : "Donor") : iAmOwner ? "Donor" : "Patient") : "Conversation";
  return { title: l ? `${l.organ} · ${l.blood_group}` : "Listing removed", sub: l ? `${otherRole} · ${l.city}` : otherRole };
}

function MessagesPage() {
  const { c: activeId } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [myId, setMyId] = useState<string>("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMyId(data.user?.id ?? ""));
  }, []);

  const { data: convos = [] } = useQuery({
    queryKey: ["my-conversations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("id, owner_id, requester_id, created_at, organ_listings(organ, blood_group, city, kind)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Conversation[];
    },
  });

  const active = convos.find((x) => x.id === activeId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="eyebrow">Messages</p>
      <h1 className="mt-2 text-3xl font-bold">Your conversations</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Support conversations only. Livora cannot assess compatibility. Matching and medical decisions belong to licensed hospitals. Do not share sensitive documents here or pay for an organ.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="divide-y rounded-2xl border bg-card">
          {convos.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">
              No conversations yet. Open a listing on the organ donation page and tap "Message" to start one.
            </p>
          )}
          {convos.map((c) => {
            const t = convoTitle(c, myId);
            return (
              <button
                key={c.id}
                onClick={() => navigate({ to: "/messages", search: { c: c.id } })}
                className={cn(
                  "flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/60",
                  c.id === activeId && "bg-muted",
                )}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{t.sub}</span>
                </span>
              </button>
            );
          })}
        </div>

        {active && myId ? (
          <ChatPanel key={active.id} convo={active} myId={myId} onSent={() => qc.invalidateQueries({ queryKey: ["my-conversations"] })} />
        ) : (
          <div className="grid min-h-80 place-items-center rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            Select a conversation to start chatting.
          </div>
        )}
      </div>
    </div>
  );
}

function ChatPanel({ convo, myId, onSent }: { convo: Conversation; myId: string; onSent: () => void }) {
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const t = convoTitle(convo, myId);

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", convo.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("id, conversation_id, sender_id, body, created_at")
        .eq("conversation_id", convo.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Message[];
    },
  });

  const qc = useQueryClient();
  useEffect(() => {
    const channel = supabase
      .channel(`chat-${convo.id}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${convo.id}` },
        () => qc.invalidateQueries({ queryKey: ["messages", convo.id] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [convo.id, qc]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = body.trim().slice(0, 2000);
    if (!text) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({ conversation_id: convo.id, body: text });
    setSending(false);
    if (error) { toast.error(error.message); return; }
    setBody("");
    qc.invalidateQueries({ queryKey: ["messages", convo.id] });
    onSent();
  }

  return (
    <div className="flex min-h-96 flex-col rounded-2xl border bg-card shadow-soft">
      <div className="border-b p-4">
        <p className="font-semibold">{t.title}</p>
        <p className="text-xs text-muted-foreground">{t.sub}</p>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: 420 }}>
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Say hello — introduce yourself and how you can help.</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === myId;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-2 text-sm",
                  mine ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={cn("mt-1 text-[10px]", mine ? "opacity-70" : "text-muted-foreground")}>
                  {new Date(m.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} className="flex items-center gap-2 border-t p-3">
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a message…"
          className="field flex-1"
          maxLength={2000}
        />
        <Button type="submit" size="icon" disabled={sending || !body.trim()} aria-label="Send message">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
