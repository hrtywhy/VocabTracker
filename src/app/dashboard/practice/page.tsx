"use client";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function Page() {
  const lang = useLang();
  return (
    <div className="flex flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("practice", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("comingSoon", lang)}</p>
      </div>
    </div>
  );
}
