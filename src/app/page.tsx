"use client";

import Link from "next/link";
import Image from "next/image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight, BookOpen, Brain, CheckCircle2, Clock3, Globe, Menu, MessageSquareText, Mic, Sparkles, Target, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";

const copy = {
  en: {
    navFeatures: "Features",
    navHow: "How it works",
    navFaq: "FAQ",
    login: "Log in",
    getStarted: "Get started",
    badge: "Built for focused IELTS prep",
    titleA: "Learn words.",
    titleB: "Remember them.",
    titleC: "Use them in IELTS.",
    subtitle: "VocabTracker helps you save vocabulary, review at the right time, and practice real IELTS skills with feedback — in one calm workspace.",
    ctaPrimary: "Start for free",
    ctaSecondary: "See how it works",
    trust1: "Spaced review",
    trust2: "Reading · Listening · Writing · Speaking",
    trust3: "Works on phone & PWA",
    previewTitle: "Your study space",
    previewDue: "Review today",
    previewWords: "5 daily words",
    previewMock: "Mini mock test",
    previewAi: "AI feedback",
    stats1: "skills covered",
    stats2: "daily words",
    stats3: "study tools in one place",
    featuresKicker: "What you get",
    featuresTitle: "Everything you need to build real vocabulary",
    featuresDesc: "Not just word lists. VocabTracker connects saving, remembering, and using words in exam-style practice.",
    f1Title: "Smart word bank",
    f1Desc: "Save words with meaning, context, level, and examples. Mark known words and focus on what you still need.",
    f2Title: "Review that sticks",
    f2Desc: "Spaced repetition, daily words, and a review queue help you remember words before you forget them.",
    f3Title: "Real IELTS practice",
    f3Desc: "Practice reading, listening, grammar, writing, and speaking with explanations and progress tracking.",
    f4Title: "Feedback that helps",
    f4Desc: "Get AI writing and speaking feedback with practical suggestions, so you know what to improve next.",
    howKicker: "How it works",
    howTitle: "A simple routine you can keep",
    howDesc: "Small daily progress beats last-minute cramming.",
    s1Title: "Collect",
    s1Desc: "Add words you meet, or pick from daily curated words.",
    s2Title: "Review",
    s2Desc: "Do a quick review session and mark words as known when they stick.",
    s3Title: "Practice",
    s3Desc: "Use words in IELTS-style tasks and track your band progress.",
    ieltsTitle: "Made for IELTS, useful for everyday English",
    ieltsDesc: "Switch your focus in settings. Whether you are aiming for a band score or learning for daily life, your words stay organized and ready to review.",
    ieltsBullet1: "Band trend and study plan",
    ieltsBullet2: "Mistakes book for weak spots",
    ieltsBullet3: "Dark mode and mobile-friendly PWA",
    faqKicker: "FAQ",
    faqTitle: "Questions, answered",
    q1: "Is VocabTracker free?",
    a1: "You can start for free and use the core vocabulary, review, and practice features.",
    q2: "Does it work on my phone?",
    a2: "Yes. It is mobile-friendly and can be installed as a PWA for a quick app-like experience.",
    q3: "Is this only for IELTS?",
    a3: "It is designed with IELTS in mind, but you can set your study focus to General English too.",
    q4: "Can I track what I already know?",
    a4: "Yes. You can mark words as known and use “show unknown only” to focus your learning.",
    finalTitle: "Ready to build a vocabulary you actually remember?",
    finalDesc: "Start small today. Your future self will thank you at test time.",
    finalCta: "Create your account",
    footer: "Built for learners who want steady progress.",
  },
  id: {
    navFeatures: "Fitur",
    navHow: "Cara kerja",
    navFaq: "FAQ",
    login: "Masuk",
    getStarted: "Mulai",
    badge: "Dibuat untuk persiapan IELTS yang fokus",
    titleA: "Pelajari kata.",
    titleB: "Ingat kata itu.",
    titleC: "Pakai di IELTS.",
    subtitle: "VocabTracker membantu kamu menyimpan kosakata, mengulang di waktu yang tepat, dan berlatih skill IELTS dengan feedback — dalam satu tempat yang tenang.",
    ctaPrimary: "Mulai gratis",
    ctaSecondary: "Lihat cara kerjanya",
    trust1: "Ulangan terjadwal",
    trust2: "Reading · Listening · Writing · Speaking",
    trust3: "Bisa di HP & PWA",
    previewTitle: "Ruang belajarmu",
    previewDue: "Ulasan hari ini",
    previewWords: "5 kata harian",
    previewMock: "Mini mock test",
    previewAi: "Feedback AI",
    stats1: "skill tercakup",
    stats2: "kata harian",
    stats3: "alat belajar dalam satu tempat",
    featuresKicker: "Yang kamu dapat",
    featuresTitle: "Semua yang kamu butuhkan untuk membangun kosakata nyata",
    featuresDesc: "Bukan sekadar daftar kata. VocabTracker menghubungkan menyimpan, mengingat, dan memakai kata dalam latihan gaya ujian.",
    f1Title: "Bank kata pintar",
    f1Desc: "Simpan kata dengan arti, konteks, level, dan contoh. Tandai kata yang sudah tahu dan fokus ke yang belum.",
    f2Title: "Ulangan yang nempel",
    f2Desc: "Spaced repetition, kata harian, dan antrean ulasan membantu kamu ingat sebelum lupa.",
    f3Title: "Latihan IELTS nyata",
    f3Desc: "Latihan reading, listening, grammar, writing, dan speaking dengan penjelasan dan pelacak progres.",
    f4Title: "Feedback yang membantu",
    f4Desc: "Dapatkan feedback writing dan speaking dari AI dengan saran praktis, jadi kamu tahu apa yang harus diperbaiki.",
    howKicker: "Cara kerja",
    howTitle: "Rutinitas sederhana yang bisa kamu jaga",
    howDesc: "Progres kecil setiap hari lebih baik daripada belajar kebut semalam.",
    s1Title: "Kumpulkan",
    s1Desc: "Tambahkan kata yang kamu temui, atau pilih dari kata harian pilihan.",
    s2Title: "Ulangi",
    s2Desc: "Lakukan sesi ulasan singkat dan tandai kata sebagai sudah tahu saat sudah nempel.",
    s3Title: "Latih",
    s3Desc: "Pakai kata dalam tugas gaya IELTS dan pantau progres band-mu.",
    ieltsTitle: "Dibuat untuk IELTS, berguna untuk bahasa Inggris sehari-hari",
    ieltsDesc: "Ganti fokus belajarmu di pengaturan. Mau target skor band atau belajar untuk sehari-hari, kata-katamu tetap rapi dan siap diulang.",
    ieltsBullet1: "Tren band dan rencana belajar",
    ieltsBullet2: "Buku kesalahan untuk titik lemah",
    ieltsBullet3: "Mode gelap dan PWA ramah HP",
    faqKicker: "FAQ",
    faqTitle: "Pertanyaan umum",
    q1: "Apakah VocabTracker gratis?",
    a1: "Kamu bisa mulai gratis dan memakai fitur inti kosakata, ulasan, dan latihan.",
    q2: "Apakah bisa dipakai di HP?",
    a2: "Bisa. Tampilan ramah HP dan bisa dipasang sebagai PWA agar terasa seperti aplikasi.",
    q3: "Apakah hanya untuk IELTS?",
    a3: "Dirancang dengan fokus IELTS, tapi kamu juga bisa atur fokus belajar ke Bahasa Inggris Umum.",
    q4: "Bisakah menandai kata yang sudah saya tahu?",
    a4: "Bisa. Kamu bisa menandai kata sebagai sudah tahu dan pakai filter “hanya tampilkan yang belum tahu”.",
    finalTitle: "Siap membangun kosakata yang benar-benar kamu ingat?",
    finalDesc: "Mulai kecil hari ini. Diri kamu nanti akan berterima kasih saat ujian.",
    finalCta: "Buat akunmu",
    footer: "Dibuat untuk pelajar yang ingin progres stabil.",
  },
} as const;

export default function LandingPage() {
  const lang = useLang();
  const t = copy[lang] ?? copy.en;
  const [open, setOpen] = useState(false);

  const nav = [
    { href: "#features", label: t.navFeatures },
    { href: "#how", label: t.navHow },
    { href: "#faq", label: t.navFaq },
  ];

  const features = [
    { icon: BookOpen, title: t.f1Title, desc: t.f1Desc, tone: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40" },
    { icon: Brain, title: t.f2Title, desc: t.f2Desc, tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40" },
    { icon: Target, title: t.f3Title, desc: t.f3Desc, tone: "text-amber-600 bg-amber-50 dark:bg-amber-950/40" },
    { icon: MessageSquareText, title: t.f4Title, desc: t.f4Desc, tone: "text-rose-600 bg-rose-50 dark:bg-rose-950/40" },
  ];

  const steps = [
    { num: "01", title: t.s1Title, desc: t.s1Desc },
    { num: "02", title: t.s2Title, desc: t.s2Desc },
    { num: "03", title: t.s3Title, desc: t.s3Desc },
  ];

  return (
    <div className="min-h-screen bg-[#fafaf8] text-slate-900 dark:bg-background dark:text-foreground">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#fafaf8]/85 backdrop-blur dark:border-border dark:bg-background/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>VocabTracker</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-slate-600 dark:text-muted-foreground md:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-slate-900 dark:hover:text-foreground transition-colors">{n.label}</a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "text-slate-700 dark:text-foreground")}>{t.login}</Link>
            <Link href="/register" className={cn(buttonVariants(), "bg-indigo-600 text-white hover:bg-indigo-700")}>{t.getStarted}</Link>
          </div>

          <button className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 md:hidden dark:border-border" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {open && (
          <div className="border-t border-slate-200 bg-[#fafaf8] px-4 py-4 md:hidden dark:border-border dark:bg-background">
            <div className="flex flex-col gap-3 text-sm">
              {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-1 text-slate-700 dark:text-foreground">{n.label}</a>)}
              <div className="mt-2 flex gap-2">
                <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "flex-1")}>{t.login}</Link>
                <Link href="/register" className={cn(buttonVariants(), "flex-1 bg-indigo-600 text-white hover:bg-indigo-700")}>{t.getStarted}</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.10),_transparent_45%)]" />
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <Badge variant="secondary" className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                {t.badge}
              </Badge>
              <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
                <span className="block">{t.titleA}</span>
                <span className="block">{t.titleB}</span>
                <span className="block text-indigo-600 dark:text-indigo-400">{t.titleC}</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-muted-foreground sm:text-lg">{t.subtitle}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-indigo-600 px-7 text-white hover:bg-indigo-700")}>
                  {t.ctaPrimary} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <a href="#how" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 rounded-full px-7")}>
                  {t.ctaSecondary}
                </a>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm text-slate-600 dark:text-muted-foreground">
                {[t.trust1, t.trust2, t.trust3].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Preview card */}
            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-indigo-100/70 to-emerald-100/60 blur-2xl dark:from-indigo-950/30 dark:to-emerald-950/20" />
              <Card className="overflow-hidden rounded-[1.5rem] border-slate-200/80 bg-white/90 shadow-xl shadow-slate-200/40 dark:border-border dark:bg-card/90 dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-border">
                  <div>
                    <p className="text-sm font-semibold">{t.previewTitle}</p>
                    <p className="text-xs text-slate-500 dark:text-muted-foreground">vocabtracker.app</p>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  </div>
                </div>
                <CardContent className="grid gap-3 p-5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-border dark:bg-muted/40">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600 dark:text-muted-foreground">{t.previewDue}</p>
                      <Clock3 className="h-4 w-4 text-indigo-500" />
                    </div>
                    <p className="mt-3 text-3xl font-bold">12</p>
                    <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-muted">
                      <div className="h-2 w-2/3 rounded-full bg-indigo-500" />
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-border dark:bg-muted/40">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600 dark:text-muted-foreground">{t.previewWords}</p>
                      <Sparkles className="h-4 w-4 text-amber-500" />
                    </div>
                    <div className="mt-3 space-y-2">
                      {["resilient", "coherent", "nuance"].map((w) => (
                        <div key={w} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm dark:bg-background/60">
                          <span className="font-medium">{w}</span>
                          <span className="text-[10px] text-emerald-600">+ add</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-950 dark:bg-indigo-950/20">
                    <div className="flex items-center gap-2 text-sm font-medium text-indigo-700 dark:text-indigo-300">
                      <Mic className="h-4 w-4" /> {t.previewAi}
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-muted-foreground">“Clear idea. Try adding one specific example to support your point.”</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-950 dark:bg-emerald-950/20">
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                      <Target className="h-4 w-4" /> {t.previewMock}
                    </div>
                    <p className="mt-3 text-2xl font-bold">Band 6.5 <span className="text-sm font-normal text-slate-500 dark:text-muted-foreground">target 7.0</span></p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-slate-200/70 bg-white/60 dark:border-border dark:bg-card/30">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
            {[
              { value: "4", label: t.stats1 },
              { value: "5", label: t.stats2 },
              { value: "1", label: t.stats3 },
            ].map((s) => (
              <div key={s.label} className="text-center sm:text-left">
                <p className="text-3xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">{s.value}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">{t.featuresKicker}</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl">{t.featuresTitle}</h2>
            <p className="mt-4 text-slate-600 dark:text-muted-foreground">{t.featuresDesc}</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {features.map((f) => (
              <Card key={f.title} className="rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-border dark:bg-card">
                <CardContent className="p-6">
                  <div className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl", f.tone)}>
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-slate-200/70 bg-slate-50/70 dark:border-border dark:bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">{t.howKicker}</p>
              <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl">{t.howTitle}</h2>
              <p className="mt-4 text-slate-600 dark:text-muted-foreground">{t.howDesc}</p>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <div key={s.num} className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-border dark:bg-card">
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{s.num}</p>
                  <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* IELTS / PWA */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">IELTS + daily English</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl">{t.ieltsTitle}</h2>
            <p className="mt-4 text-slate-600 dark:text-muted-foreground">{t.ieltsDesc}</p>
            <ul className="mt-6 space-y-3">
              {[t.ieltsBullet1, t.ieltsBullet2, t.ieltsBullet3].map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-slate-700 dark:text-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[1.75rem] border border-slate-200/80 bg-gradient-to-br from-white to-indigo-50/50 p-6 shadow-sm dark:border-border dark:from-card dark:to-indigo-950/10">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Globe, label: "EN / ID", desc: "Bilingual interface" },
                { icon: BookOpen, label: "Word bank", desc: "Save & organize" },
                { icon: Brain, label: "SRS review", desc: "Remember longer" },
                { icon: MessageSquareText, label: "AI feedback", desc: "Writing & speaking" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-white/80 p-4 dark:bg-background/50">
                  <item.icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <p className="mt-3 font-medium">{item.label}</p>
                  <p className="text-sm text-slate-500 dark:text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-slate-200/70 bg-white/50 dark:border-border dark:bg-card/20">
          <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
            <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">{t.faqKicker}</p>
            <h2 className="mt-3 text-center font-serif text-3xl font-medium tracking-tight sm:text-4xl">{t.faqTitle}</h2>
            <Accordion type="single" collapsible className="mt-10">
              {[
                { q: t.q1, a: t.a1 },
                { q: t.q2, a: t.a2 },
                { q: t.q3, a: t.a3 },
                { q: t.q4, a: t.a4 },
              ].map((item, i) => (
                <AccordionItem key={item.q} value={`q-${i}`}>
                  <AccordionTrigger className="text-left text-base">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-slate-600 dark:text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-[2rem] bg-slate-900 px-6 py-12 text-center text-white dark:bg-indigo-950/40 dark:border dark:border-indigo-900/50 sm:px-10">
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">{t.finalTitle}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-300">{t.finalDesc}</p>
            <div className="mt-8">
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-white px-8 text-slate-900 hover:bg-slate-100")}>
                {t.finalCta} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 px-4 py-8 dark:border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white"><Sparkles className="h-3.5 w-3.5" /></span>
            <span>VocabTracker</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-muted-foreground">{t.footer}</p>
        </div>
      </footer>
    </div>
  );
}
