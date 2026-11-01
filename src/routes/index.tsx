import { createFileRoute, Link } from "@tanstack/react-router";
import { HandHeart, HeartHandshake, ShieldCheck, Stethoscope, Wallet, Lock, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {useQuery} from "@tanstack/react-query";
import {supabase} from "@/integrations/supabase/client";
import {useLanguage} from "@/lib/language";
import {OrganNotice} from "@/components/TrustGuide";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Livora — Give. Receive. Save lives." },
      { name: "description", content: "Organ awareness, donor pledges and medical financial support. Licensed hospitals handle matching." },
      { property: "og:title", content: "Livora — Give. Receive. Save lives." },
      { property: "og:description", content: "Organ awareness, donor pledges and reviewed treatment support." },
    ],
  }),
  component: Index,
});

const pillars = [
  { icon: HandHeart, title: "Pledge to donate", text: "Record your donation pledge and find official NOTTO registration. Medical decisions remain with licensed hospitals.", to: "/organ-new", search: { kind: "donate" as const }, cta: "Become a donor" },
  { icon: Stethoscope, title: "Request support", text: "Raise awareness for an organ need. Livora does not match patients with donors.", to: "/organ-new", search: { kind: "request" as const }, cta: "Request support" },
  { icon: Wallet, title: "Ask for financial help", text: "Facing treatment costs you can't cover? Share your situation and let supporters step in.", to: "/financial-new", search: undefined, cta: "Request help" },
];

const steps = [
  ["Create your account", "Sign up securely and complete your profile."],
  ["Submit your request", "Pledge, raise awareness or ask for financial aid."],
  ["We verify it", "Our team reviews every submission before it goes live."],
  ["Get connected", "Approved submissions appear publicly. Review status is available in your dashboard."],
];

function Index() {
  const {t,language}=useLanguage();
  const {data:counts}=useQuery({queryKey:["trust-counts"],queryFn:async()=>{const {data,error}=await supabase.rpc("livora_counts");if(error)throw error;return data as {verified_requests:number;registered_donors:number;partner_hospitals:number};}});
  return (
    <>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow">Awareness · Pledges · Support</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">
              Livora<br /><span className="text-primary">{t("Save lives.")}</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              {language === "hi" ? "अंगदान की प्रतिज्ञा, अंग की आवश्यकता के लिए जागरूकता और उपचार के लिए सहायता। चिकित्सा निर्णय और मिलान केवल अधिकृत अस्पताल करते हैं।" : "Organ donation pledges, awareness for organ needs and medical treatment support. Matching and medical decisions belong to licensed hospitals."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild><Link to="/organ-new" search={{ kind: "donate" }}>{t("Become a donor")}</Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/financial-new">{t("Ask for financial help")}</Link></Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary" />Account contacts not on public listings</span>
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
            <div key={t(p.title)} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><p.icon className="h-5 w-5" /></span>
              <h3 className="mt-5 text-xl font-semibold">{t(p.title)}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.text}</p>
              <Button variant="link" className="mt-4 h-auto justify-start p-0" asChild>
                <Link to={p.to} search={p.search as never}>{t(p.cta)} →</Link>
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

      <section className="mx-auto max-w-6xl px-4 py-10"><h2 className="text-2xl font-bold">{language === "hi" ? "Livora के बारे में" : "About Livora"}</h2><p className="mt-3 max-w-3xl text-muted-foreground">{language === "hi" ? "Livora जागरूकता, दान की प्रतिज्ञा और रोगियों की सहायता का मंच है। यह अंग प्रत्यारोपण या चिकित्सा मिलान की व्यवस्था नहीं करता।" : "Livora is an awareness, pledge and support platform for patients, caregivers, donors and supporters. Administrative approval is not a medical guarantee."}</p><div className="mt-6 grid gap-5 sm:grid-cols-3">{([["verified_requests","Approved requests"],["registered_donors","Registered pledge donors"],["partner_hospitals","Confirmed partner hospitals"]] as const).map(([key,label])=><div key={key}><p className="text-3xl font-bold text-primary">{counts ? counts[key] : "—"}</p><p className="text-sm text-muted-foreground">{label}</p></div>)}</div><OrganNotice/><p className="text-sm text-muted-foreground">Owner confirmation needed: reviewer qualifications, contact details and service procedures.</p></section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-6 rounded-2xl bg-ink p-10 text-ink-foreground md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-4">
            <ShieldCheck className="h-10 w-10 shrink-0 text-accent" />
            <div>
              <h2 className="text-2xl font-bold">Trust & safety come first</h2>
              <p className="mt-2 max-w-xl text-sm opacity-75">Organ trade is illegal and blocked. Administrators review submissions before display. Uploaded documents are restricted to the owner and reviewers. Do not include contact details in public text.</p>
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
