import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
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
        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/organs" className={link} activeProps={active}>Organ donation</Link>
          <Link to="/financial-help" className={link} activeProps={active}>Financial help</Link>
          {user && <Link to="/messages" search={{ c: undefined }} className={link} activeProps={active}>Messages</Link>}
          {user && <Link to="/dashboard" className={link} activeProps={active}>Dashboard</Link>}
          {isAdmin && <Link to="/admin" className={link} activeProps={active}>Admin</Link>}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild><Link to="/auth">Sign in</Link></Button>
              <Button size="sm" asChild><Link to="/auth" search={{ mode: "signup" }}>Get started</Link></Button>
            </>
          )}
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto border-t px-4 py-2 md:hidden">
        <Link to="/organs" className={link} activeProps={active}>Organs</Link>
        <Link to="/financial-help" className={link} activeProps={active}>Financial help</Link>
        {user && <Link to="/messages" search={{ c: undefined }} className={link} activeProps={active}>Messages</Link>}
        {user && <Link to="/dashboard" className={link} activeProps={active}>Dashboard</Link>}
        {isAdmin && <Link to="/admin" className={link} activeProps={active}>Admin</Link>}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-lg font-bold">Livora</p>
          <p className="mt-2 text-sm opacity-70">Connecting donors, patients and supporters — safely and free of charge.</p>
        </div>
        <p className="text-sm opacity-70">Every request is reviewed by our team before it goes public. Medical decisions always stay with licensed hospitals.</p>
        <p className="text-sm opacity-70">Buying or selling organs is illegal and never allowed. In an emergency, call 112 first.</p>
      </div>
    </footer>
  );
}
