"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { setLang, useLang } from "@/hooks/use-lang";
import { learnLessons } from "@/content/ielts";
import { useAuth } from "@/context/AuthContext";
import styles from "./landing.module.css";

// Landing page: a printed learner's dictionary. The hero is one real entry,
// its headword marked with a highlighter, the way students mark their books.
// Everything else stays quiet: hairline rules, ink, white paper.

const copy = {
  en: {
    navHow: "How it works",
    navPractice: "IELTS practice",
    navFaq: "Questions",
    login: "Log in",
    signup: "Create free account",
    title: "Learn a word once. Keep it for the exam.",
    subtitle:
      "Save the words you meet, review each one just before you would forget it, then use it in IELTS Writing and Speaking with feedback on every answer.",
    cta: "Create free account",
    ctaLogged: "Open my word bank",
    cta2: "I already have an account",
    entryPos: "adjective",
    entryDef: "able to recover quickly after something difficult happens",
    entryEx: "Coastal cities must become more resilient to flooding.",
    entryExLabel: "IELTS Writing Task 2",
    entryId: "Indonesian",
    entryIdText: "tangguh; cepat pulih",
    entryReview: "Review schedule",
    reviewDays: ["Today", "Day 3", "Day 7", "Day 14", "Day 30"],
    entryNote: "Each review pushes the next one further out.",
    howTitle: "How a word sticks",
    steps: [
      ["Save it", "Add a word you found in an article, a podcast or a practice test. Meaning, example and Indonesian translation are filled in for you."],
      ["Review it on time", "Each day you see only the words that are about to fade. Get one right and it comes back later; miss it and it comes back sooner."],
      ["Use it", "Put the word to work in a timed essay or a recorded answer, so it moves from recognised to used."],
    ],
    practiceTitle: "Practice for all four IELTS skills",
    practiceIntro: "Short sets you can finish in one sitting, plus a 70-minute mini mock test when you want the real feeling.",
    practice: [
      ["Reading", "Passages with True / False / Not Given, multiple choice and sentence completion.", "Your score and the answer explained."],
      ["Listening", "A talk read aloud once, then note completion and multiple choice.", "Your score, and where you missed the detail."],
      ["Writing", "Task 1 and Task 2 with a timer and a live word count.", "A band estimate, four criteria and corrected sentences."],
      ["Speaking", "Part 1, 2 and 3 prompts. Record your answer on your phone.", "A transcript, a band estimate and what to work on."],
    ],
    youGet: "You get back",
    correctionLabel: "From a Writing check",
    correctionBefore: "Many student need more informations before choose a university.",
    correctionAfter: "Many students need more information before choosing a university.",
    localTitle: "Made for learners in Indonesia",
    localBody:
      "Every word carries its Indonesian meaning next to the English one, and the whole app works in English or Bahasa Indonesia. It runs in your phone's browser and installs like an app, so a five-minute review fits on the commute.",
    localFacts: ["English and Bahasa Indonesia", "Install it on your phone", "Free to start"],
    faqTitle: "Questions",
    faqs: [
      ["Is VocabTracker free?", "Yes. The word bank, daily reviews and practice sets are free. AI checks for Writing and Speaking have a daily limit per account so they stay free for everyone."],
      ["Can I use it on my phone?", "Yes. Open it in your phone's browser and choose “Add to Home Screen” to use it like an app."],
      ["Is it only for IELTS?", "IELTS Academic is the focus, but the word bank and reviews work for any English you're learning."],
      ["Can I bring my own word list?", "Yes. Add words one at a time, or paste up to 30 at once and the meanings and examples are filled in for you."],
      ["Are the band scores official?", "No. They are AI estimates to guide your practice. Only an IELTS test centre gives an official score."],
    ],
    finalTitle: "Start with the five words of the day.",
    finalCta: "Create free account",
    footerTerms: "Terms",
    footerPrivacy: "Privacy",
    footerContact: "Contact",
  },
  id: {
    navHow: "Cara kerja",
    navPractice: "Latihan IELTS",
    navFaq: "Pertanyaan",
    login: "Masuk",
    signup: "Buat akun gratis",
    title: "Pelajari satu kata, ingat sampai hari tes.",
    subtitle:
      "Simpan kata yang kamu temui, ulangi tepat sebelum lupa, lalu pakai di Writing dan Speaking IELTS dengan feedback di setiap jawaban.",
    cta: "Buat akun gratis",
    ctaLogged: "Buka bank kataku",
    cta2: "Saya sudah punya akun",
    entryPos: "adjective",
    entryDef: "able to recover quickly after something difficult happens",
    entryEx: "Coastal cities must become more resilient to flooding.",
    entryExLabel: "IELTS Writing Task 2",
    entryId: "Bahasa Indonesia",
    entryIdText: "tangguh; cepat pulih",
    entryReview: "Jadwal ulang",
    reviewDays: ["Hari ini", "Hari 3", "Hari 7", "Hari 14", "Hari 30"],
    entryNote: "Setiap ulangan membuat jadwal berikutnya makin jauh.",
    howTitle: "Supaya kata benar-benar nempel",
    steps: [
      ["Simpan", "Tambah kata dari artikel, podcast atau soal latihan. Arti, contoh dan terjemahan Indonesia terisi otomatis."],
      ["Ulangi tepat waktu", "Tiap hari kamu hanya melihat kata yang mulai terlupa. Benar, kata muncul lagi nanti; salah, kata muncul lebih cepat."],
      ["Pakai", "Gunakan kata itu di esai berwaktu atau jawaban rekaman, supaya bukan cuma dikenal tapi juga dipakai."],
    ],
    practiceTitle: "Latihan untuk keempat skill IELTS",
    practiceIntro: "Set pendek yang selesai dalam sekali duduk, plus mini mock test 70 menit untuk merasakan tes sungguhan.",
    practice: [
      ["Reading", "Bacaan dengan soal True / False / Not Given, pilihan ganda dan melengkapi kalimat.", "Skor dan penjelasan jawaban."],
      ["Listening", "Rekaman dibacakan sekali, lalu isi catatan dan pilihan ganda.", "Skor, dan bagian detail yang terlewat."],
      ["Writing", "Task 1 dan Task 2 dengan timer dan penghitung kata.", "Perkiraan band, empat kriteria dan kalimat yang diperbaiki."],
      ["Speaking", "Soal Part 1, 2 dan 3. Rekam jawaban dari HP.", "Transkrip, perkiraan band dan hal yang perlu dilatih."],
    ],
    youGet: "Yang kamu dapat",
    correctionLabel: "Dari cek Writing",
    correctionBefore: "Many student need more informations before choose a university.",
    correctionAfter: "Many students need more information before choosing a university.",
    localTitle: "Dibuat untuk pelajar di Indonesia",
    localBody:
      "Setiap kata punya arti bahasa Indonesia di samping bahasa Inggrisnya, dan seluruh aplikasi bisa dipakai dalam bahasa Inggris atau Indonesia. Jalan di browser HP dan bisa dipasang seperti aplikasi, jadi ulangan lima menit muat di perjalanan.",
    localFacts: ["Bahasa Inggris dan Indonesia", "Pasang di HP", "Gratis untuk mulai"],
    faqTitle: "Pertanyaan",
    faqs: [
      ["Apakah VocabTracker gratis?", "Ya. Bank kata, ulangan harian dan set latihan gratis. Cek AI untuk Writing dan Speaking punya batas harian per akun supaya tetap gratis untuk semua."],
      ["Bisa dipakai di HP?", "Bisa. Buka di browser HP lalu pilih “Tambahkan ke Layar Utama” untuk memakainya seperti aplikasi."],
      ["Hanya untuk IELTS?", "Fokusnya IELTS Academic, tapi bank kata dan ulangan berguna untuk bahasa Inggris apa pun."],
      ["Bisa bawa daftar kata sendiri?", "Bisa. Tambah satu per satu, atau tempel sampai 30 kata sekaligus dan arti serta contohnya terisi otomatis."],
      ["Apakah skor band-nya resmi?", "Tidak. Itu perkiraan AI untuk memandu latihan. Skor resmi hanya dari pusat tes IELTS."],
    ],
    finalTitle: "Mulai dengan lima kata hari ini.",
    finalCta: "Buat akun gratis",
    footerTerms: "Ketentuan",
    footerPrivacy: "Privasi",
    footerContact: "Kontak",
  },
} as const;

export default function Home() {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const t = copy[lang];
  const { user } = useAuth();

  const primary = user
    ? { href: "/dashboard/bank", label: t.ctaLogged }
    : { href: "/signup", label: t.cta };

  return (
    <div className={styles.page}>
      <a href="#main" className={styles.skip}>Skip to content</a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand}>
            <Image src="/logo-transparent.png" alt="" width={36} height={36} className={styles.brandMark} priority />
            <span>VocabTracker</span>
          </Link>
          <nav className={styles.nav} aria-label="Main">
            <a href="#how">{t.navHow}</a>
            <a href="#practice">{t.navPractice}</a>
            <a href="#faq">{t.navFaq}</a>
          </nav>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.langToggle}
              onClick={() => setLang(lang === "id" ? "en" : "id")}
              aria-label={lang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
            >
              {lang === "id" ? "EN" : "ID"}
            </button>
            <Link href="/login" className={styles.textLink}>{t.login}</Link>
            <Link href={primary.href} className={styles.btnInk}>{user ? t.ctaLogged : t.signup}</Link>
          </div>
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
        {open && (
          <nav id="mobile-menu" className={styles.mobileMenu} aria-label="Main">
            <a href="#how" onClick={() => setOpen(false)}>{t.navHow}</a>
            <a href="#practice" onClick={() => setOpen(false)}>{t.navPractice}</a>
            <a href="#faq" onClick={() => setOpen(false)}>{t.navFaq}</a>
            <button type="button" className={styles.langToggle} onClick={() => setLang(lang === "id" ? "en" : "id")}>
              {lang === "id" ? "English" : "Bahasa Indonesia"}
            </button>
            <Link href="/login">{t.login}</Link>
            <Link href={primary.href} className={styles.btnInk}>{user ? t.ctaLogged : t.signup}</Link>
          </nav>
        )}
      </header>

      <main id="main">
        {/* Hero: headline left, a dictionary entry right */}
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.h1}>{t.title}</h1>
            <p className={styles.lede}>{t.subtitle}</p>
            <div className={styles.ctaRow}>
              <Link href={primary.href} className={styles.btnInkLg}>{primary.label}</Link>
              {!user && <Link href="/login" className={styles.textLink}>{t.cta2}</Link>}
            </div>
          </div>

          <article className={styles.entry} aria-label="Example word entry: resilient">
            <header className={styles.entryHead}>
              <h2 className={styles.headword}>
                <span className={styles.highlight}>re·sil·ient</span>
              </h2>
              <span className={styles.level} title="CEFR level">C1</span>
            </header>
            <p className={styles.pron}>
              <span className={styles.ipa}>/rɪˈzɪl.i.ənt/</span>
              <span className={styles.pos}>{t.entryPos}</span>
            </p>
            <ol className={styles.senses}>
              <li>
                <p className={styles.def}>{t.entryDef}</p>
                <p className={styles.example}>{t.entryEx}</p>
                <p className={styles.source}>{t.entryExLabel}</p>
              </li>
            </ol>
            <dl className={styles.gloss}>
              <dt>{t.entryId}</dt>
              <dd>{t.entryIdText}</dd>
            </dl>
            <div className={styles.schedule}>
              <p className={styles.scheduleLabel}>{t.entryReview}</p>
              <ol className={styles.timeline}>
                {t.reviewDays.map((d, i) => (
                  <li
                    key={d}
                    className={i === 0 ? styles.tickDone : styles.tick}
                    // Real intervals (0, 3, 7, 14, 30 days) on a square-root scale: gaps grow, labels stay legible.
                    style={{ left: `${Math.sqrt([0, 3, 7, 14, 30][i] / 30) * 100}%` }}
                  >
                    <span className={styles.dot} aria-hidden />
                    <span>{d}</span>
                  </li>
                ))}
              </ol>
              <p className={styles.scheduleNote}>{t.entryNote}</p>
            </div>
          </article>
        </section>

        {/* A true sequence, so it is numbered */}
        <section id="how" className={styles.section}>
          <h2 className={styles.h2}>{t.howTitle}</h2>
          <ol className={styles.steps}>
            {t.steps.map(([title, body], i) => (
              <li key={title} className={styles.step}>
                <span className={styles.stepNum} aria-hidden>{i + 1}</span>
                <h3 className={styles.h3}>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="practice" className={styles.section}>
          <div className={styles.practiceHead}>
            <h2 className={styles.h2}>{t.practiceTitle}</h2>
            <p className={styles.sectionIntro}>{t.practiceIntro}</p>
          </div>
          <div className={styles.practiceGrid}>
            <dl className={styles.skills}>
              {t.practice.map(([skill, what, back]) => (
                <div key={skill} className={styles.skillRow}>
                  <dt className={styles.skillName}>{skill}</dt>
                  <dd className={styles.skillWhat}>{what}</dd>
                  <dd className={styles.skillBack}>
                    <span className={styles.srOnly}>{t.youGet}: </span>
                    {back}
                  </dd>
                </div>
              ))}
            </dl>
            <figure className={styles.correction}>
              <figcaption>{t.correctionLabel}</figcaption>
              <p className={styles.before}>
                <del>{t.correctionBefore}</del>
              </p>
              <p className={styles.after}>
                <ins>{t.correctionAfter}</ins>
              </p>
            </figure>
          </div>
        </section>

        <section id="lessons" className={styles.section}>
          <div className={styles.practiceHead}>
            <h2 className={styles.h2}>{lang === "id" ? "Delapan pelajaran inti, gratis" : "Eight core lessons, free"}</h2>
            <p className={styles.sectionIntro}>
              {lang === "id"
                ? "Pelajaran singkat 10 sampai 15 menit tentang format tes dan cara menjawab tiap tipe soal. Masing-masing diakhiri latihan."
                : "Short 10 to 15 minute lessons on the test format and how to answer each question type. Each ends with practice."}
            </p>
          </div>
          <ol className={styles.lessonList}>
            {learnLessons.map((l) => (
              <li key={l.id}>
                <span className={styles.lessonTitle}>{l.title}</span>
                <span className={styles.lessonMeta}>{l.minutes} {lang === "id" ? "menit" : "min"}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section}>
          <div className={styles.local}>
            <h2 className={styles.h2}>{t.localTitle}</h2>
            <div>
              <p className={styles.sectionIntro}>{t.localBody}</p>
              <ul className={styles.facts}>
                {t.localFacts.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section id="faq" className={styles.section}>
          <div className={styles.faq}>
            <h2 className={styles.h2}>{t.faqTitle}</h2>
            <Accordion type="single" collapsible className={styles.accordion}>
              {t.faqs.map(([q, a], i) => (
                <AccordionItem key={q} value={`q${i}`} className={styles.faqItem}>
                  <AccordionTrigger className={styles.faqQ}>{q}</AccordionTrigger>
                  <AccordionContent className={styles.faqA}>{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className={styles.final}>
          <p className={styles.finalTitle}>{t.finalTitle}</p>
          <Link href={primary.href} className={styles.btnInkLg}>{user ? t.ctaLogged : t.finalCta}</Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span className={styles.brandSmall}>
            <Image src="/logo-transparent.png" alt="" width={24} height={24} />
            VocabTracker
          </span>
          <nav aria-label="Footer" className={styles.footerNav}>
            <Link href="/terms">{t.footerTerms}</Link>
            <Link href="/privacy">{t.footerPrivacy}</Link>
            <Link href="/contact">{t.footerContact}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
