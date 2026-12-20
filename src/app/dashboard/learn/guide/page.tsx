"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, Headphones, Mic, PenLine, Target } from "lucide-react";
import { LearnNav } from "@/components/learn/learn-nav";

export default function StudyGuidePage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <LearnNav />
      <div>
        <Badge variant="secondary" className="mb-2">Panduan & aturan belajar</Badge>
        <h1 className="text-2xl font-bold tracking-tight">Panduan Belajar IELTS</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Halaman ini berisi panduan dan aturan belajar. Untuk action harian, gunakan Dashboard (target, streak, dan pengingat) serta menu Practice.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base"><Target className="h-4 w-4 text-indigo-600" /> Aturan inti (wajib)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
          <div>
            <p className="font-medium text-foreground">1. 100 hours rule</p>
            <p>Anggap kita perlu latihan 100 jam untuk membuat otak terbiasa dengan sesuatu yang baru. Dalam rentang waktu beberapa minggu atau bulan sebelum tes IELTS, siapkan minimal 100 jam khusus untuk belajar dan latihan.</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Contoh: waktu tes 50 hari lagi, berarti minimal siapkan rata-rata 2 jam sehari.</li>
              <li>Contoh: jika tes 3 bulan lagi, bisa dijadwalkan latihan seminggu 3 kali dengan durasi 2-2,5 jam.</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-foreground">2. Never go 3 days without practice</p>
            <p>Agar tidak mudah lupa, jangan lewatkan latihan atau belajar selama 3 hari berturut-turut.</p>
          </div>
          <div>
            <p className="font-medium text-foreground">3. Fokus (tanpa distraksi)</p>
            <p>Saat sedang latihan, pastikan tidak ada distraksi. Lepas dari media sosial, kalau perlu nonaktifkan gadget.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base"><Clock className="h-4 w-4 text-indigo-600" /> Contoh jadwal (untuk yang kerja atau kuliah)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-6 text-muted-foreground">
          <p>Dengan asumsi aktivitas sampai jam 5 sore, tiba di rumah jam 6-7:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Istirahat 1 jam untuk mandi, makan, sholat, dan lain-lain.</li>
            <li>Latihan IELTS 3 jam dari jam 8 sampai 11 malam.</li>
            <li>Dilakukan seminggu 4 kali: Senin, Rabu, Jumat, dan Minggu.</li>
          </ul>
          <p className="font-medium text-foreground">Target: 12 jam per minggu = 120 jam dalam 3 bulan.</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Headphones className="h-4 w-4 text-indigo-600" /> Listening</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-6 text-muted-foreground">
            <p>Kerjakan tes di buku sambil memutar audio sebagai simulasi tes sebenarnya. Manfaatkan kunci jawaban untuk evaluasi.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Pertanyaan dan jawaban <span className="font-medium text-foreground">selalu berurutan</span>.</li>
              <li>Audio <span className="font-medium text-foreground">tidak diulang</span>, jadi fokus sangat penting.</li>
              <li>Saat ada waktu contoh soal di awal, pakai untuk skimming semua soal di part itu (cari kata kunci, lihat opsi, tebak topik).</li>
              <li>Jangan hanya dengar sambil masak: duduk, pause, ulang, catat kata baru.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><BookOpen className="h-4 w-4 text-indigo-600" /> Reading</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-6 text-muted-foreground">
            <p>Kunci: <span className="font-medium text-foreground">skimming</span> dan <span className="font-medium text-foreground">scanning</span>.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Baca soal + jawaban dulu, jangan baca passage dulu.</li>
              <li>Cari kata kunci di soal (tahun, tanggal, nama tempat/orang, merk, dll).</li>
              <li>Scan passage untuk menemukan kata kunci, lalu baca detail paragrafnya.</li>
              <li>Awal latihan: selesaikan 5 paket untuk dapat feel dan catat waktu. Lanjut: target 1 paket 50 menit, sisakan 10 menit untuk cek.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><PenLine className="h-4 w-4 text-indigo-600" /> Writing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-6 text-muted-foreground">
            <p>Yang dinilai: <span className="font-medium text-foreground">grammar, struktur, dan perbendaharaan kata</span>.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Pembagian waktu: Task 1 15-20 menit, sisanya untuk Task 2.</li>
              <li>Task 1 itu soal <span className="font-medium text-foreground">fakta</span>. Jangan menambah hal yang tidak ada di gambar/chart atau membuat asumsi.</li>
              <li>Task 2 berisi asumsi dan opini yang didukung alasan/contoh.</li>
              <li>Paragraf pertama boleh paraphrase soal, maksimal 2 kalimat.</li>
              <li>Latihan: tulis Task 1 (150 kata) dan Task 2 (250 kata), lalu cek grammar/kosa kata.</li>
            </ul>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="font-medium text-foreground">Contoh Task 1 (fakta, bukan asumsi)</p>
              <p className="mt-1"><span className="font-medium">Kurang tepat:</span> Salmon appear to spend most of their lives in sea rather than at rivers.</p>
              <p><span className="font-medium">Lebih tepat:</span> Salmon spend the early stage of their life in rivers for more than four years. They then migrate to the sea, where they live for approximately five years before returning to rivers to lay their eggs.</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="font-medium text-foreground">Contoh paraphrase Task 1</p>
              <p className="mt-1"><span className="font-medium">Soal:</span> The diagrams show a museum and its surroundings in 1990 and 2010...</p>
              <p><span className="font-medium">Paraphrase:</span> The diagrams illustrate how a museum and the area around it changed between 1990 and 2010.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Mic className="h-4 w-4 text-indigo-600" /> Speaking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-6 text-muted-foreground">
            <ul className="list-disc space-y-1 pl-5">
              <li>Untuk awal, yang penting berani ngomong dulu. Jangan pikirkan grammar dulu.</li>
              <li>Setelah lancar, baru perhatikan detail: vocab dan grammar.</li>
              <li>Gunakan vocab sesuai konteks; kata &quot;sophisticated&quot; yang tidak pas malah membingungkan.</li>
              <li>Latihan efektif: jawab pertanyaan speaking topic, rekam, transkrip, lalu evaluasi.</li>
              <li>Shadowing melatih mulut, tapi ngobrol dengan orang nyata tetap perlu untuk melatih respons.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="border-amber-200 bg-amber-50/60 dark:border-amber-900/50 dark:bg-amber-950/10">
        <CardContent className="p-4 text-sm text-amber-900 dark:text-amber-200">
          <p className="font-semibold">Penutup</p>
          <p className="mt-1">Silakan diamalkan. Mudah-mudahan bermanfaat. Semoga berhasil.</p>
          <p className="mt-2 text-xs opacity-80">Catatan: panduan ini bersumber dari catatan belajar pribadi pengguna dan berlaku sebagai referensi latihan IELTS.</p>
        </CardContent>
      </Card>
    </div>
  );
}
