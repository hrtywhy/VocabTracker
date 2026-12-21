"use client";

import { useRef, useState } from "react";
import { Check, Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// Ready-made avatars: an emoji on a soft colour, drawn as a tiny SVG so nothing loads from the network.
const PRESETS: { emoji: string; bg: string }[] = [
  { emoji: "🦉", bg: "#e0e7ff" }, { emoji: "🦊", bg: "#ffedd5" }, { emoji: "🐼", bg: "#e5e7eb" },
  { emoji: "🐨", bg: "#e0f2fe" }, { emoji: "🐯", bg: "#fef3c7" }, { emoji: "🦁", bg: "#fde68a" },
  { emoji: "🐸", bg: "#dcfce7" }, { emoji: "🐙", bg: "#fce7f3" }, { emoji: "🐧", bg: "#cffafe" },
  { emoji: "🦄", bg: "#f3e8ff" }, { emoji: "🐳", bg: "#dbeafe" }, { emoji: "🐝", bg: "#fef9c3" },
];

export function presetAvatar(emoji: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="${bg}"/><text x="64" y="66" font-size="76" text-anchor="middle" dominant-baseline="central">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function fileToAvatar(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });
  const img = document.createElement("img");
  img.src = dataUrl;
  await img.decode();
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  const scale = Math.max(size / img.width, size / img.height);
  const w = img.width * scale; const h = img.height * scale;
  ctx.fillStyle = "#e5e7eb";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function AvatarPicker({
  value,
  googlePhoto,
  fallback,
  lang,
  onChange,
  onError,
}: {
  value: string;
  googlePhoto?: string | null;
  fallback: string;
  lang: "en" | "id";
  onChange: (avatar: string) => void;
  onError: (message: string) => void;
}) {
  const id = lang === "id";
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const current = value || googlePhoto || "";

  const pick = (avatar: string) => { onChange(avatar); setOpen(false); };

  const onFile = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { onError(id ? "Pilih file gambar." : "Choose an image file."); return; }
    if (file.size > 5_000_000) { onError(id ? "Gambar maksimal 5 MB." : "Image must be 5 MB or less."); return; }
    try { pick(await fileToAvatar(file)); } catch { onError(id ? "Gambar tidak bisa dibuka." : "Couldn't open that image."); }
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16 rounded-2xl">
        <AvatarImage src={current} alt="" />
        <AvatarFallback className="rounded-2xl text-lg">{fallback}</AvatarFallback>
      </Avatar>
      <div className="flex flex-wrap gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm">{id ? "Pilih foto" : "Choose photo"}</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{id ? "Pilih foto profil" : "Choose a profile photo"}</DialogTitle>
              <DialogDescription>{id ? "Pilih avatar, pakai foto Google, atau unggah fotomu." : "Pick an avatar, use your Google photo, or upload your own."}</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
              {PRESETS.map((p) => {
                const src = presetAvatar(p.emoji, p.bg);
                const selected = value === src;
                return (
                  <button
                    key={p.emoji}
                    type="button"
                    onClick={() => pick(src)}
                    aria-label={p.emoji}
                    aria-pressed={selected}
                    className={cn("relative rounded-2xl p-0.5 transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected && "ring-2 ring-primary")}
                  >
                    <Avatar className="size-12 rounded-2xl"><AvatarImage src={src} alt="" /></Avatar>
                    {selected && <Check className="absolute -right-1 -top-1 size-4 rounded-full bg-primary p-0.5 text-primary-foreground" aria-hidden />}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload className="mr-2 size-4" aria-hidden />{id ? "Unggah foto" : "Upload photo"}
              </Button>
              {googlePhoto && (
                <Button type="button" variant="outline" size="sm" onClick={() => pick("")}>
                  {id ? "Pakai foto Google" : "Use Google photo"}
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>{id ? "Hapus" : "Remove"}</Button>
        )}
      </div>
    </div>
  );
}
