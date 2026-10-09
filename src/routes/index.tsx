import { createFileRoute, Link } from "@tanstack/react-router";
import { HandHeart, HeartHandshake, ShieldCheck, Stethoscope, Wallet, Lock, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Livora — Give. Receive. Save lives." },
      { name: "description", content: "Register as an organ donor, request an organ, or ask for financial help with medical treatment. Every request is verified." },
      { property: "og:title", content: "Livora — Give. Receive. Save lives." },
      { property: "og:description", content: "Organ donation, organ requests and medical financial help — verified and free." },
    ],
  }),
  component: Index,
});

const pillars = [
  { icon: HandHeart, title: "Pledge to donate", text: "Register as a living or posthumous organ donor. Hospitals contact you only after a verified match.", to: "/organ-new", search: { kind: "donate" as const }, cta: "Become a donor" },
  { icon: Stethoscope, title: "Request an organ", text: "Raise a clear, hospital-backed request so compatible donors in your region can find it.", to: "/organ-new", search: { kind: "request" as const }, cta: "Request an organ" },
  { icon: Wallet, title: "Ask for financial help", text: "Facing treatment costs you can't cover? Share your situation and let supporters step in.", to: "/financial-new", search: undefined, cta: "Request help" },
];

const steps = [
  ["Create your account", "Sign up securely and complete your profile."],
  ["Submit your request", "Pledge, request an organ or ask for financial aid."],
  ["We verify it", "Our team reviews every submission before it goes live."],
  ["Get connected", "Approved requests reach donors, hospitals and supporters."],
];

function Index() {
  return (
    <>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow">Verified · Free · Private</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">
              Give. Receive.<br /><span className="text-primary">Save lives.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              One trusted place to pledge organs, find a donor, or get financial support for medical treatment.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild><Link to="/organ-new" search={{ kind: "donate" }}>Become a donor</Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/financial-new">Ask for financial help</Link></Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary" />Contact details never public</span>
              <span className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary" />Every request reviewed</span>
            </div>
          </div>
          <div className="relative">
            <img src={hero} alt="A doctor holding a patient's hands" width={1280} height={1024} className="aspect-[5/4] w-full rounded-2xl object-cover shadow-soft" />
            <div className="absolute -bottom-6 left-6 rounded-xl border bg-card p-4 shadow-soft">
              <p className="text-xs text-muted-foreground">One donor can save</p>
              <p className="font-display text-2xl font-bold text-primary">up to 8 lives</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="eyebrow">What you can do</p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">Three ways to help — or be helped</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.title} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><p.icon className="h-5 w-5" /></span>
              <h3 className="mt-5 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.text}</p>
              <Button variant="link" className="mt-4 h-auto justify-start p-0" asChild>
                <Link to={p.to} search={p.search as never}>{p.cta} →</Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">Simple, safe, supervised</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t}>
                <span className="font-display text-4xl font-bold text-accent">0{i + 1}</span>
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-6 rounded-2xl bg-ink p-10 text-ink-foreground md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-4">
            <ShieldCheck className="h-10 w-10 shrink-0 text-accent" />
            <div>
              <h2 className="text-2xl font-bold">Trust & safety come first</h2>
              <p className="mt-2 max-w-xl text-sm opacity-75">Organ trade is illegal and blocked. Financial requests are checked against hospital documents. Your phone and address are never shown publicly.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" asChild><Link to="/organs">Browse requests</Link></Button>
            <Button variant="outline" className="bg-transparent" asChild><Link to="/financial-help"><HeartHandshake className="h-4 w-4" />Support someone</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
