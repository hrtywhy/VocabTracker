"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight, BookOpen, Brain, CheckCircle2, Menu, MessageSquareText, Mic, Sparkles, Target, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import { useAuth } from "@/context/AuthContext";

const copy = {
  en: {
    navHome: "Home",
    navFeatures: "Features",
    navHow: "How it works",
    navFaq: "FAQ",
    login: "Log in",
    signup: "Sign up",
    hello: "Your friendly vocab buddy",
    title: "Learn English words,",
    title2: "keep them for good.",
    subtitle: "Save new words, practice a little every day, and get ready for IELTS with a space that feels light and easy to use.",
    cta: "Start learning",
    cta2: "See features",
    pill1: "5 daily words",
    pill2: "IELTS practice",
    pill3: "Free to start",
    quickTitle: "Quick start",
    quickDesc: "Pick what you want to do today. One small step is enough.",
    q1: "Word Bank",
    q1d: "Save words with meaning and examples.",
    q2: "Daily Review",
    q2d: "Remember words before they fade.",
    q3: "IELTS Practice",
    q3d: "Reading, listening, writing, speaking.",
    q4: "AI Feedback",
    q4d: "See what to fix and how to improve.",
    featTitle: "Everything in one cozy place",
    featDesc: "Built for real study habits, not just long word lists.",
    f1t: "Personal word bank",
    f1d: "Collect words you meet, mark known ones, and focus on what matters.",
    f2t: "Review that sticks",
    f2d: "Spaced review, streaks, and daily words keep your memory fresh.",
    f3t: "Practice for IELTS",
    f3d: "Try reading, listening, grammar, writing, speaking, and mini mock tests.",
    f4t: "Track your progress",
    f4d: "See your activity, band trend, and mistakes in one clear view.",
    howTitle: "How it works",
    howDesc: "A simple routine you can actually keep.",
    s1: "Collect",
    s1d: "Add a word you found, or grab today's 5 words.",
    s2: "Review",
    s2d: "Do a quick review and mark words as known.",
    s3: "Use it",
    s3d: "Practice in real IELTS-style tasks and grow your band.",
    whyTitle: "Made for IELTS, good for everyday English",
    whyDesc: "Switch your focus anytime. Your words stay organized, ready to review, and easy to practice.",
    b1: "Works on phone and as a PWA",
    b2: "Dark mode for night study",
    b3: "English and Bahasa Indonesia",
    faqTitle: "FAQ",
    faq1: "Is VocabTracker free?",
    faq1a: "Yes, you can start free and use the core features.",
    faq2: "Can I use it on my phone?",
    faq2a: "Yes. It works well on mobile and can be installed like an app (PWA).",
    faq3: "Is it only for IELTS?",
    faq3a: "IELTS is the main focus, but you can also use it for everyday English.",
    faq4: "Can I import my own words?",
    faq4a: "Yes. You can add words one by one or import a list in bulk.",
    finalTitle: "Ready to remember more words?",
    finalDesc: "Start small today. A few words a day really add up.",
    finalCta: "Create free account",
    footer: "VocabTracker · learn a little every day.",
  },
  id: {
    navHome: "Beranda",
    navFeatures: "Fitur",
    navHow: "Cara kerja",
    navFaq: "FAQ",
    login: "Masuk",
    signup: "Daftar",
    hello: "Teman kosakata yang ramah",
    title: "Belajar kata bahasa Inggris,",
    title2: "ingat lebih lama.",
    subtitle: "Simpan kata baru, latihan sedikit tiap hari, dan siap IELTS dengan tampilan yang ringan dan mudah dipakai.",
    cta: "Mulai belajar",
    cta2: "Lihat fitur",
    pill1: "5 kata harian",
    pill2: "Latihan IELTS",
    pill3: "Gratis untuk mulai",
    quickTitle: "Mulai cepat",
    quickDesc: "Pilih yang mau kamu lakukan hari ini. Satu langkah kecil sudah cukup.",
    q1: "Bank Kata",
    q1d: "Simpan kata dengan arti dan contoh.",
    q2: "Ulasan Harian",
    q2d: "Ingat kata sebelum terlupa.",
    q3: "Latihan IELTS",
    q3d: "Reading, listening, writing, speaking.",
    q4: "Feedback AI",
    q4d: "Lihat yang perlu diperbaiki dan cara meningkatkannya.",
    featTitle: "Semua ada di satu tempat yang nyaman",
    featDesc: "Dibuat untuk kebiasaan belajar nyata, bukan cuma daftar kata panjang.",
    f1t: "Bank kata pribadi",
    f1d: "Kumpulkan kata yang kamu temui, tandai yang sudah tahu, dan fokus ke yang penting.",
    f2t: "Ulangan yang nempel",
    f2d: "Spaced review, streak, dan kata harian menjaga ingatanmu tetap segar.",
    f3t: "Latihan untuk IELTS",
    f3d: "Coba reading, listening, grammar, writing, speaking, dan mini mock test.",
    f4t: "Lacak progresmu",
    f4d: "Lihat aktivitas, tren band, dan kesalahan di satu tampilan jelas.",
    howTitle: "Cara kerjanya",
    howDesc: "Rutinitas sederhana yang benar-benar bisa dijaga.",
    s1: "Kumpulkan",
    s1d: "Tambah kata yang kamu temukan, atau ambil 5 kata hari ini.",
    s2: "Ulangi",
    s2d: "Lakukan ulasan singkat dan tandai kata yang sudah nempel.",
    s3: "Pakai",
    s3d: "Latihan di tugas gaya IELTS dan naikkan band-mu.",
    whyTitle: "Dibuat untuk IELTS, berguna untuk bahasa Inggris sehari-hari",
    whyDesc: "Ganti fokus kapan saja. Katamu tetap rapi, siap diulang, dan mudah dilatih.",
    b1: "Bisa di HP dan sebagai PWA",
    b2: "Mode gelap untuk belajar malam",
    b3: "Bahasa Inggris dan Bahasa Indonesia",
    faqTitle: "Pertanyaan umum",
    faq1: "Apakah VocabTracker gratis?",
    faq1a: "Ya, kamu bisa mulai gratis dan pakai fitur utamanya.",
    faq2: "Bisa dipakai di HP?",
    faq2a: "Bisa. Tampilan ramah mobile dan bisa dipasang seperti aplikasi (PWA).",
    faq3: "Hanya untuk IELTS?",
    faq3a: "Fokus utamanya IELTS, tapi juga bisa untuk bahasa Inggris sehari-hari.",
    faq4: "Bisa impor kata sendiri?",
    faq4a: "Bisa. Kamu bisa tambah satu per satu atau impor banyak sekaligus.",
    finalTitle: "Siap ingat lebih banyak kata?",
    finalDesc: "Mulai kecil hari ini. Sedikit demi sedikit jadi banyak.",
    finalCta: "Buat akun gratis",
    footer: "VocabTracker · belajar sedikit setiap hari.",
  },
} as const;

export default function Home() {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const t = copy[lang];
  const { user } = useAuth();
  // Logged in → open the feature; logged out → sign up, then land on it.
  const to = (path: string) => (user ? path : `/signup?next=${encodeURIComponent(path)}`);

  const quick = [
    { icon: BookOpen, href: to("/dashboard/bank"), title: t.q1, desc: t.q1d, color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300" },
    { icon: Brain, href: to("/dashboard/review"), title: t.q2, desc: t.q2d, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" },
    { icon: Target, href: to("/dashboard/practice"), title: t.q3, desc: t.q3d, color: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" },
    { icon: MessageSquareText, href: to("/dashboard/practice/writing"), title: t.q4, desc: t.q4d, color: "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300" },
  ];

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-[#fbfaf7]/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo-transparent.png" alt="VocabTracker logo" width={40} height={40} className="h-10 w-10 rounded-xl" />
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">VocabTracker</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex dark:text-slate-300">
            <a href="#features" className="hover:text-indigo-700 dark:hover:text-indigo-300">{t.navFeatures}</a>
            <a href="#how" className="hover:text-indigo-700 dark:hover:text-indigo-300">{t.navHow}</a>
            <a href="#faq" className="hover:text-indigo-700 dark:hover:text-indigo-300">{t.navFaq}</a>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Button asChild variant="ghost" className="font-semibold"><Link href="/login">{t.login}</Link></Button>
            <Button asChild className="rounded-full bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"><Link href="/signup">{t.signup}</Link></Button>
          </div>
          <button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 md:hidden dark:border-slate-800" onClick={() => setOpen((v) => !v)} aria-label="Open menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {open && (
          <div className="border-t border-slate-200 bg-[#fbfaf7] px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-3 text-sm font-semibold">
              <a href="#features" onClick={() => setOpen(false)}>{t.navFeatures}</a>
              <a href="#how" onClick={() => setOpen(false)}>{t.navHow}</a>
              <a href="#faq" onClick={() => setOpen(false)}>{t.navFaq}</a>
              <Link href="/login" className="pt-2 text-indigo-700 dark:text-indigo-300">{t.login}</Link>
              <Link href="/signup" className="inline-flex h-10 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">{t.signup}</Link>
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute -left-20 top-10 h-56 w-56 rounded-full bg-amber-200/60 blur-3xl dark:bg-amber-500/10" />
          <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-indigo-200/60 blur-3xl dark:bg-indigo-500/10" />
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:items-center md:py-20">
            <div>
              <Badge className="mb-5 rounded-full bg-indigo-100 px-4 py-1.5 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" /> {t.hello}
              </Badge>
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white">
                {t.title}
                <span className="block text-indigo-600 dark:text-indigo-400">{t.title2}</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">{t.subtitle}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="h-12 rounded-full bg-indigo-600 px-7 font-semibold text-white hover:bg-indigo-700">
                  <Link href="/signup">{t.cta} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-slate-300 px-7 font-semibold dark:border-slate-700">
                  <a href="#features">{t.cta2}</a>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-2.5">
                {[t.pill1, t.pill2, t.pill3].map((p) => (
                  <span key={p} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> {p}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -right-3 -top-3 h-full w-full rounded-[2rem] bg-indigo-100 dark:bg-indigo-950/30" />
              <div className="relative rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Image src="/logo-transparent.png" alt="VocabTracker" width={44} height={44} className="h-11 w-11 rounded-2xl" />
                    <div>
                      <p className="text-sm font-bold">VocabTracker</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">your daily study space</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">Day 7 🔥</span>
                </div>
                <div className="space-y-3">
                  {[
                    { w: "resilient", m: "able to recover quickly", c: "bg-indigo-50 dark:bg-indigo-950/30" },
                    { w: "coherent", m: "clear and easy to understand", c: "bg-amber-50 dark:bg-amber-950/20" },
                    { w: "nuance", m: "a small but important difference", c: "bg-emerald-50 dark:bg-emerald-950/20" },
                  ].map((item) => (
                    <div key={item.w} className={cn("flex items-center justify-between rounded-2xl px-4 py-3", item.c)}>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{item.w}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.m}</p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-200">+ add</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white dark:bg-indigo-600">
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-200">Today&apos;s goal</p>
                  <p className="mt-1 text-sm">Review 10 words · 3 done already</p>
                  <div className="mt-3 h-2 rounded-full bg-white/20"><div className="h-2 w-1/3 rounded-full bg-emerald-400" /></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{t.quickTitle}</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.quickDesc}</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quick.map((q) => (
              <Link key={q.title} href={q.href} className="rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
              <Card className="h-full rounded-3xl border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                <CardContent className="p-6">
                  <div className={cn("mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl", q.color)}>
                    <q.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold">{q.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{q.desc}</p>
                </CardContent>
              </Card>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white py-14 dark:bg-slate-900/40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.featTitle}</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">{t.featDesc}</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {[
                { icon: BookOpen, title: t.f1t, desc: t.f1d },
                { icon: Brain, title: t.f2t, desc: t.f2d },
                { icon: Mic, title: t.f3t, desc: t.f3d },
                { icon: Target, title: t.f4t, desc: t.f4d },
              ].map((f) => (
                <div key={f.title} className="flex gap-4 rounded-3xl border border-slate-200 bg-[#fbfaf7] p-6 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{t.howTitle}</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.howDesc}</h2>
              <div className="mt-8 space-y-5">
                {[[ "1", t.s1, t.s1d], ["2", t.s2, t.s2d], ["3", t.s3, t.s3d]].map(([n, title, desc]) => (
                  <div key={n} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">{n}</div>
                    <div>
                      <p className="font-bold">{title}</p>
                      <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-xl font-extrabold">{t.whyTitle}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{t.whyDesc}</p>
              <div className="mt-6 space-y-3">
                {[t.b1, t.b2, t.b3].map((b) => (
                  <div key={b} className="flex items-center gap-3 rounded-2xl bg-[#fbfaf7] px-4 py-3 text-sm font-medium dark:bg-slate-950">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="bg-white py-14 dark:bg-slate-900/40">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="mb-8 text-center text-3xl font-extrabold tracking-tight">{t.faqTitle}</h2>
            <Accordion type="single" collapsible className="rounded-3xl border border-slate-200 bg-[#fbfaf7] px-6 dark:border-slate-800 dark:bg-slate-950">
              {[[ "1", t.faq1, t.faq1a], ["2", t.faq2, t.faq2a], ["3", t.faq3, t.faq3a], ["4", t.faq4, t.faq4a]].map(([id, q, a]) => (
                <AccordionItem key={id} value={id}>
                  <AccordionTrigger className="text-left font-semibold">{q}</AccordionTrigger>
                  <AccordionContent className="text-slate-600 dark:text-slate-300">{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="rounded-[2rem] bg-indigo-600 px-6 py-12 text-center text-white shadow-xl shadow-indigo-200 dark:shadow-none">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.finalTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-indigo-100">{t.finalDesc}</p>
            <Button asChild size="lg" className="mt-7 h-12 rounded-full bg-white px-8 font-semibold text-indigo-700 hover:bg-indigo-50">
              <Link href="/signup">{t.finalCta} <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Image src="/logo-transparent.png" alt="VocabTracker" width={28} height={28} className="h-7 w-7 rounded-lg" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">VocabTracker</span>
          </div>
          <p>{t.footer}</p>
          <nav aria-label="Footer" className="flex gap-4">
            <Link href="/terms" className="hover:text-indigo-700 dark:hover:text-indigo-300">Terms</Link>
            <Link href="/privacy" className="hover:text-indigo-700 dark:hover:text-indigo-300">Privacy</Link>
            <Link href="/contact" className="hover:text-indigo-700 dark:hover:text-indigo-300">Contact</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
