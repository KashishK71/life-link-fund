import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { HeartPulse, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

import { useLanguage } from "@/lib/language";
import { useTheme } from "@/lib/theme";

export function SiteHeader() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const link = "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
  const active = { className: "text-foreground" };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <HeartPulse className="h-4 w-4" />
          </span>
          Livora
        </Link>
        <nav className="hidden items-center gap-4 lg:flex">
          <Link to="/contact" className={link}>{t("Help")}</Link>
          <Link to="/emergency-resources" className={link} activeProps={active}>{t("Emergency help")}</Link>
          <Link to="/organs" className={link} activeProps={active}>{t("Organ donation")}</Link>
          <Link to="/financial-help" className={link} activeProps={active}>{t("Financial help")}</Link>
          {user && <Link to="/messages" search={{ c: undefined }} className={link} activeProps={active}>{t("Messages")}</Link>}
          {user && <Link to="/dashboard" className={link} activeProps={active}>{t("Dashboard")}</Link>}
          {isAdmin && <Link to="/admin" className={link} activeProps={active}>Admin</Link>}
        </nav>
        <div className="flex items-center gap-2">
          <select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)} className="field max-w-24"><option value="en">English</option><option value="hi">हिन्दी</option></select>
          <Button variant="ghost" size="icon" className="h-11 w-11" onClick={toggleTheme} aria-label={theme === "dark" ? t("Switch to light mode") : t("Switch to dark mode")} title={theme === "dark" ? t("Switch to light mode") : t("Switch to dark mode")}>
            {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
          {user ? (
            <Button variant="outline" size="sm" onClick={signOut}>{t("Sign out")}</Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild><Link to="/auth">{t("Sign in")}</Link></Button>
              <Button size="sm" asChild><Link to="/auth" search={{ mode: "signup" }}>{t("Get started")}</Link></Button>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto border-t px-4 py-2 lg:hidden">
        <Link to="/emergency-resources" className={`${link} min-h-11 inline-flex items-center`} activeProps={active}>{t("Emergency help")}</Link>
        <Link to="/organs" className={link} activeProps={active}>Organs</Link>
        <Link to="/financial-help" className={link} activeProps={active}>{t("Financial help")}</Link>
        {user && <Link to="/messages" search={{ c: undefined }} className={link} activeProps={active}>{t("Messages")}</Link>}
        {user && <Link to="/dashboard" className={link} activeProps={active}>{t("Dashboard")}</Link>}
        {isAdmin && <Link to="/admin" className={link} activeProps={active}>Admin</Link>}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-lg font-bold">Livora</p>
          <p className="mt-2 text-sm opacity-70">Awareness, pledges and support for patients, caregivers and donors.</p>
        </div>
        <p className="text-sm opacity-70">Every request is reviewed by our team before it goes public. Medical decisions always stay with licensed hospitals.</p>
        <p className="text-sm opacity-70">Buying or selling organs is illegal and never allowed. In an emergency, call 112 first.</p>
      </div>
    <nav aria-label="Information" className="mx-auto flex max-w-6xl flex-wrap gap-6 px-4 pb-8 text-sm">
      {(["about","contact","privacy","terms","faq"] as const).map(page=><Link key={page} to={`/${page}`} className="min-h-11 capitalize underline">{page === "privacy" ? t("Privacy policy") : t(page)}</Link>)}
      <Link to="/emergency-resources" className="min-h-11 inline-flex items-center underline">{t("Emergency help")}</Link>
    </nav></footer>
  );
}
