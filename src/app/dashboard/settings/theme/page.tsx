"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Monitor } from "lucide-react";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

export default function ThemeSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const lang = useLang();
  useEffect(() => setMounted(true), []);

  const options = [
    { value: "light", label: t("light", lang), icon: Sun },
    { value: "dark", label: t("dark", lang), icon: Moon },
    { value: "system", label: t("system", lang), icon: Monitor },
  ] as const;

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("changeTheme", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("themeDesc", lang)}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("theme", lang)}</CardTitle>
          <CardDescription>{t("themeDesc", lang)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Label>{t("appearance", lang)}</Label>
          <div className="grid gap-2 sm:grid-cols-3">
            {options.map((opt) => {
              const Icon = opt.icon;
              const active = mounted && theme === opt.value;
              return (
                <Button
                  key={opt.value}
                  type="button"
                  variant={active ? "default" : "outline"}
                  className="justify-start gap-2"
                  onClick={() => setTheme(opt.value)}
                >
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </Button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">{t("themeHint", lang)}</p>
        </CardContent>
      </Card>
    </div>
  );
}
