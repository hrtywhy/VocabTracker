"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Clock, Headphones, Mic, PenLine, Target } from "lucide-react";
import { LearnNav } from "@/components/learn/learn-nav";
import { useLang } from "@/hooks/use-lang";
import type { ReactNode } from "react";

type L = { en: ReactNode; id: ReactNode };
const B = ({ children }: { children: ReactNode }) => <span className="font-medium text-foreground">{children}</span>;

export default function StudyGuidePage() {
  const lang = useLang();
  const x = (v: L) => v[lang === "id" ? "id" : "en"];

  const sections: { icon: typeof Target; title: L; body: ReactNode }[] = [
    {
      icon: Target,
      title: { en: "Three habits that matter most", id: "Tiga kebiasaan paling penting" },
      body: (
        <>
          <div>
            <p className="font-medium text-foreground">{x({ en: "1. Plan enough hours, as a guide", id: "1. Rencanakan cukup jam belajar, sebagai patokan" })}</p>
            <p>{x({
              en: "Many learners find that around 100 focused hours over the weeks before the test makes a clear difference. Treat it as a rough guide, not a rule: if you are already close to your target you may need less, and moving up a full band usually takes more.",
              id: "Banyak pelajar merasa sekitar 100 jam belajar yang fokus dalam beberapa minggu sebelum tes membuat perbedaan yang jelas. Anggap ini patokan kasar, bukan aturan: kalau sudah dekat dengan target mungkin cukup lebih sedikit, dan naik satu band penuh biasanya butuh lebih banyak.",
            })}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>{x({ en: "Test in 50 days: about 2 hours a day gets you there.", id: "Tes 50 hari lagi: sekitar 2 jam sehari." })}</li>
              <li>{x({ en: "Test in 3 months: three sessions a week of 2 to 2.5 hours.", id: "Tes 3 bulan lagi: tiga sesi seminggu, masing-masing 2 sampai 2,5 jam." })}</li>
              <li>{x({ en: "Short on time? 35 minutes a day, every day, still beats one long weekend session.", id: "Waktu terbatas? 35 menit setiap hari tetap lebih baik daripada satu sesi panjang di akhir pekan." })}</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-foreground">{x({ en: "2. Don't go three days without practice", id: "2. Jangan lewatkan latihan tiga hari berturut-turut" })}</p>
            <p>{x({ en: "Gaps make you forget faster. Even a 10-minute review keeps the streak and the memory going.", id: "Jeda membuat cepat lupa. Review 10 menit pun sudah menjaga streak dan ingatan." })}</p>
          </div>
          <div>
            <p className="font-medium text-foreground">{x({ en: "3. Practise without distractions", id: "3. Latihan tanpa distraksi" })}</p>
            <p>{x({ en: "Put your phone away and close social media while you practise.", id: "Jauhkan ponsel dan tutup media sosial saat latihan." })}</p>
          </div>
        </>
      ),
    },
    {
      icon: Clock,
      title: { en: "Sample week for people who work or study", id: "Contoh jadwal untuk yang kerja atau kuliah" },
      body: (
        <>
          <p>{x({ en: "If you finish at 5 p.m. and get home around 6 or 7:", id: "Dengan asumsi aktivitas selesai jam 5 sore dan tiba di rumah jam 6-7:" })}</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>{x({ en: "Take an hour to rest, eat and pray.", id: "Istirahat 1 jam untuk mandi, makan, sholat, dan lain-lain." })}</li>
            <li>{x({ en: "Study from 8 to 10 or 11 p.m.", id: "Belajar dari jam 8 sampai 10 atau 11 malam." })}</li>
            <li>{x({ en: "Four evenings a week, for example Monday, Wednesday, Friday and Sunday.", id: "Empat malam seminggu, misalnya Senin, Rabu, Jumat, dan Minggu." })}</li>
          </ul>
          <p><B>{x({ en: "That is 8 to 12 hours a week, or roughly 100 to 140 hours over three months.", id: "Itu 8 sampai 12 jam per minggu, atau sekitar 100 sampai 140 jam dalam tiga bulan." })}</B></p>
        </>
      ),
    },
    {
      icon: Headphones,
      title: { en: "Listening", id: "Listening" },
      body: (
        <>
          <p>{x({ en: "Do book tests with the audio playing, as in the real test, then check with the answer key.", id: "Kerjakan tes di buku sambil memutar audio seperti tes sebenarnya, lalu evaluasi dengan kunci jawaban." })}</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>{x({ en: <>Questions and answers <B>always come in order</B>.</>, id: <>Pertanyaan dan jawaban <B>selalu berurutan</B>.</> })}</li>
            <li>{x({ en: <>The audio is <B>played once</B>, so focus matters.</>, id: <>Audio <B>hanya diputar sekali</B>, jadi fokus sangat penting.</> })}</li>
            <li>{x({ en: "Use the example time at the start to skim every question in that part: keywords, options, likely topic.", id: "Pakai waktu contoh soal di awal untuk skimming semua soal di part itu: kata kunci, opsi, tebakan topik." })}</li>
            <li>{x({ en: "Don't just listen while cooking: sit down, pause, replay and note new words.", id: "Jangan hanya mendengar sambil masak: duduk, pause, ulang, dan catat kata baru." })}</li>
          </ul>
        </>
      ),
    },
    {
      icon: BookOpen,
      title: { en: "Reading", id: "Reading" },
      body: (
        <>
          <p>{x({ en: <>The key skills are <B>skimming</B> and <B>scanning</B>.</>, id: <>Kuncinya <B>skimming</B> dan <B>scanning</B>.</> })}</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>{x({ en: "Read the questions and options before the passage.", id: "Baca soal dan opsi dulu, jangan baca passage dulu." })}</li>
            <li>{x({ en: "Find keywords in the question: years, dates, names of places or people, brands.", id: "Cari kata kunci di soal: tahun, tanggal, nama tempat atau orang, merek." })}</li>
            <li>{x({ en: "Scan the passage for them, then read that paragraph closely.", id: "Scan passage untuk menemukannya, lalu baca detail paragraf itu." })}</li>
            <li>{x({ en: "Start with five full tests to get a feel and time yourself. Then aim for 50 minutes per test with 10 minutes to check.", id: "Awalnya selesaikan 5 paket untuk dapat feel dan catat waktu. Lalu targetkan 50 menit per paket dan sisakan 10 menit untuk cek." })}</li>
            <li>{x({ en: "Stuck on a long sentence? Paste it into AI tools → Reading sentence breakdown.", id: "Bingung dengan kalimat panjang? Tempel di Alat AI → Urai kalimat Reading." })}</li>
          </ul>
        </>
      ),
    },
    {
      icon: PenLine,
      title: { en: "Writing", id: "Writing" },
      body: (
        <>
          <p>{x({ en: <>Examiners look at <B>task response, coherence, vocabulary and grammar</B>.</>, id: <>Yang dinilai: <B>respons tugas, koherensi, kosakata, dan grammar</B>.</> })}</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>{x({ en: "Spend 15 to 20 minutes on Task 1 and the rest on Task 2.", id: "Task 1 15-20 menit, sisanya untuk Task 2." })}</li>
            <li>{x({ en: <>Task 1 is about <B>facts</B>. Don&rsquo;t add anything that isn&rsquo;t in the chart or make assumptions.</>, id: <>Task 1 itu soal <B>fakta</B>. Jangan menambah hal yang tidak ada di gambar atau membuat asumsi.</> })}</li>
            <li>{x({ en: "Task 2 is your opinion, supported by reasons and examples.", id: "Task 2 berisi opini yang didukung alasan dan contoh." })}</li>
            <li>{x({ en: "Open by paraphrasing the question in no more than two sentences.", id: "Paragraf pertama boleh paraphrase soal, maksimal 2 kalimat." })}</li>
            <li>{x({ en: "Practise: write Task 1 (150 words) and Task 2 (250 words), then check grammar and vocabulary.", id: "Latihan: tulis Task 1 (150 kata) dan Task 2 (250 kata), lalu cek grammar dan kosakata." })}</li>
          </ul>
          <div className="rounded-lg border p-3">
            <p className="font-medium text-foreground">{x({ en: "Task 1: facts, not assumptions", id: "Task 1: fakta, bukan asumsi" })}</p>
            <p className="mt-1"><B>{x({ en: "Weak: ", id: "Kurang tepat: " })}</B>Salmon appear to spend most of their lives in sea rather than at rivers.</p>
            <p><B>{x({ en: "Better: ", id: "Lebih tepat: " })}</B>Salmon spend the early stage of their life in rivers for more than four years. They then migrate to the sea, where they live for approximately five years before returning to rivers to lay their eggs.</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="font-medium text-foreground">{x({ en: "Task 1 paraphrase", id: "Contoh paraphrase Task 1" })}</p>
            <p className="mt-1"><B>{x({ en: "Question: ", id: "Soal: " })}</B>The diagrams show a museum and its surroundings in 1990 and 2010...</p>
            <p><B>Paraphrase: </B>The diagrams illustrate how a museum and the area around it changed between 1990 and 2010.</p>
          </div>
        </>
      ),
    },
    {
      icon: Mic,
      title: { en: "Speaking", id: "Speaking" },
      body: (
        <ul className="list-disc space-y-1 pl-5">
          <li>{x({ en: "At first, just get talking. Don't worry about grammar yet.", id: "Untuk awal, yang penting berani bicara dulu. Jangan pikirkan grammar dulu." })}</li>
          <li>{x({ en: "Once you're fluent, work on vocabulary and grammar.", id: "Setelah lancar, baru perhatikan kosakata dan grammar." })}</li>
          <li>{x({ en: <>Use words that fit the context; a &quot;sophisticated&quot; word in the wrong place confuses the listener.</>, id: <>Gunakan kata yang sesuai konteks; kata &quot;sophisticated&quot; yang tidak pas malah membingungkan.</> })}</li>
          <li>{x({ en: "Answer a topic question, record it, transcribe it, then review it.", id: "Jawab pertanyaan topik, rekam, transkrip, lalu evaluasi." })}</li>
          <li>{x({ en: "Shadowing trains your mouth, but talking to real people trains your responses.", id: "Shadowing melatih mulut, tapi ngobrol dengan orang nyata melatih respons." })}</li>
        </ul>
      ),
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <LearnNav />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{x({ en: "IELTS study guide", id: "Panduan belajar IELTS" })}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {x({
            en: "Habits and tips for each skill. For daily tasks, use the Dashboard (today's step, streak and reminders) and Practice.",
            id: "Kebiasaan dan tips untuk setiap skill. Untuk tugas harian, gunakan Dashboard (langkah hari ini, streak, dan pengingat) serta menu Practice.",
          })}
        </p>
      </div>

      {sections.map((s, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <s.icon className="h-4 w-4 text-indigo-600" aria-hidden /> {x(s.title)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">{s.body}</CardContent>
        </Card>
      ))}

      <p className="text-xs text-muted-foreground">
        {x({
          en: "Based on a learner's own study notes; use it as a practice reference, not official IELTS guidance.",
          id: "Bersumber dari catatan belajar pribadi pelajar; gunakan sebagai referensi latihan, bukan panduan resmi IELTS.",
        })}
      </p>
    </div>
  );
}
