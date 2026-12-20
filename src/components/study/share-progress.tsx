"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { useProfile } from "@/hooks/use-profile";
import { getVocabularies } from "@/services/vocabService";
import { getActivity, getExtras, getPlan, getScores, getStreak } from "@/lib/study-store";
import { overallBand, skillBands } from "@/lib/skill-insights";
import { weekXp } from "@/lib/xp-store";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Stats = { name: string; streak: number; words: number; mastered: number; band: number | null; target: string; xp: number };

const INK = "#14213D";
const PAPER = "#FCFCFD";
const RULE = "#D6DCE5";
const MARK = "#FFE45C";

function draw(s: Stats, lang: "en" | "id"): HTMLCanvasElement {
  const id = lang === "id";
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);
  const font = (w: number, px: number) => `${w} ${px}px Poppins, system-ui, sans-serif`;

  g.fillStyle = INK;
  g.font = font(600, 36);
  g.fillText("VocabTracker", 96, 132);
  g.font = font(400, 32);
  g.fillStyle = "#56607A";
  g.fillText(id ? "Progres IELTS" : "IELTS progress", 96, 182);

  g.fillStyle = INK;
  g.font = font(700, 84);
  const title = s.name ? `${s.name}` : id ? "Belajar IELTS" : "Studying for IELTS";
  g.fillText(title.slice(0, 18), 96, 340);

  // Highlighted streak line, like a dictionary entry marked with a highlighter.
  const streakText = id ? `${s.streak} hari beruntun` : `${s.streak}-day streak`;
  g.font = font(600, 64);
  const tw = g.measureText(streakText).width;
  g.fillStyle = MARK;
  g.fillRect(90, 398, tw + 16, 70);
  g.fillStyle = INK;
  g.fillText(streakText, 96, 454);

  const rows: [string, string][] = [
    [id ? "Kata di Bank Kata" : "Words in my bank", String(s.words)],
    [id ? "Dikuasai" : "Mastered", String(s.mastered)],
    [id ? "Perkiraan band" : "Estimated band", s.band !== null ? s.band.toFixed(1) : "–"],
    ["Target", s.target],
    [id ? "XP minggu ini" : "XP this week", String(s.xp)],
  ];
  let y = 610;
  for (const [label, value] of rows) {
    g.strokeStyle = RULE;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(96, y - 70);
    g.lineTo(W - 96, y - 70);
    g.stroke();
    g.fillStyle = "#56607A";
    g.font = font(400, 38);
    g.fillText(label, 96, y);
    g.fillStyle = INK;
    g.font = font(600, 54);
    const vw = g.measureText(value).width;
    g.fillText(value, W - 96 - vw, y + 4);
    y += 128;
  }
  g.fillStyle = "#56607A";
  g.font = font(400, 30);
  g.fillText("vocabtracker.pages.dev", 96, H - 96);
  return c;
}

export function ShareProgressButton() {
  const { user } = useAuth();
  const lang = useLang();
  const profile = useProfile();
  const [busy, setBusy] = useState(false);
  const id = lang === "id";

  if (!user) return null;

  const share = async () => {
    setBusy(true);
    try {
      const words = await getVocabularies(user.uid).catch(() => []);
      const activity = getActivity(user.uid);
      const stats: Stats = {
        name: profile.name.split(" ")[0] ?? "",
        streak: getStreak(activity, getExtras(user.uid).frozen),
        words: words.length,
        mastered: words.filter((w) => w.mastery === "mastered").length,
        band: overallBand(skillBands(getScores(user.uid))),
        target: Number(getPlan(user.uid).targetBand || 6.5).toFixed(1),
        xp: weekXp(activity),
      };
      await document.fonts?.load("600 64px Poppins").catch(() => undefined);
      const canvas = draw(stats, lang);
      const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/png"));
      if (!blob) throw new Error("no image");
      const file = new File([blob], "vocabtracker-progress.png", { type: "image/png" });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], text: id ? "Progres IELTS saya di VocabTracker" : "My IELTS progress on VocabTracker" });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast.success(id ? "Gambar progres diunduh." : "Progress image downloaded.");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) toast.error(id ? "Gagal membuat gambar." : "Couldn't make the image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" onClick={share} disabled={busy}>
      <Share2 className="mr-2 size-4" /> {id ? "Bagikan progres" : "Share progress"}
    </Button>
  );
}
