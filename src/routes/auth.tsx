import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useLanguage } from "@/lib/language";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" } => (s["mode"] === "signup" ? { mode: "signup" } : {}),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Sign in — Livora" },
      { name: "description", content: "Sign in or create your Livora account to donate, request organs or ask for help." },
      { property: "og:title", content: "Sign in — Livora" },
      { property: "og:description", content: "Access your Livora account." },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
  fullName: z.string().trim().max(100).optional(),
});

function AuthPage() {
  const { t } = useLanguage();
  const { mode } = Route.useSearch();
  const [signup, setSignup] = useState(mode === "signup");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({ email: fd.get("email"), password: fd.get("password"), fullName: fd.get("fullName") || undefined });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Invalid input"); return; }
    setBusy(true);
    const { email, password, fullName } = parsed.data;
    if (signup) {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: window.location.origin, data: { full_name: fullName } },
      });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      navigate({ to: "/dashboard" });
    }
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) { toast.error("Google sign-in failed"); return; }
    if (r.redirected) return;
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="bg-hero">
      <div className="mx-auto flex max-w-md flex-col px-4 py-16">
        <div className="rounded-2xl border bg-card p-8 shadow-soft">
          {sent ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold">{t("Check your email")}</h1>
              <p className="mt-2 text-sm text-muted-foreground">We sent you a confirmation link. Open it to activate your account.</p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold">{signup ? t("Create your account") : t("Welcome back")}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{signup ? "Join a verified community of donors and supporters." : "Sign in to manage your requests."}</p>
              <Button variant="outline" className="mt-6 w-full" onClick={google}>{t("Continue with Google")}</Button>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
              <form onSubmit={onSubmit} className="space-y-4">
                {signup && (
                  <div className="space-y-1.5"><Label htmlFor="fullName">{t("Full name")}</Label><Input id="fullName" name="fullName" required /></div>
                )}
                <div className="space-y-1.5"><Label htmlFor="email">{t("Email")}</Label><Input id="email" name="email" type="email" required /></div>
                <div className="space-y-1.5"><Label htmlFor="password">{t("Password")}</Label><Input id="password" name="password" type="password" required /></div>
                <Button type="submit" className="w-full" disabled={busy}>{busy ? t("Please wait…") : signup ? t("Create account") : t("Sign in")}</Button>
              </form>
              <p className="mt-6 text-center text-sm text-muted-foreground">
                {signup ? t("Already have an account?") : t("New to Livora?")}{" "}
                <button className="font-semibold text-primary" onClick={() => setSignup(!signup)}>{signup ? t("Sign in") : t("Create one")}</button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
