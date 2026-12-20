"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

type Resource = {
  name: string;
  url: string;
  note: string;
  types: string[];
  cost?: Cost;
  level?: string;
};

type Cost = "Free" | "Free + paid" | "Paid";

const resources: Resource[] = [
  { name: "DORS.AI", url: "https://www.dors.ai/en/", note: "AI tool for practice.", types: ["Apps"] },
  { name: "EFSET", url: "https://www.efset.org/", note: "Free English level test.", types: ["Apps"] },
  { name: "ELSA", url: "https://elsaspeak.com/en/ai/", note: "Speaking and pronunciation app.", types: ["Apps"] },
  { name: "IELTS Vocab", url: "https://play.google.com/store/apps/details?id=com.youredu.gurulango_ielts_vocab", note: "IELTS vocabulary app.", types: ["Apps"] },
  { name: "Miracle FunBox - BBC", url: "https://play.google.com/store/apps/dev?id=8590410519543928991&hl=id", note: "BBC learning apps collection.", types: ["Apps"] },
  { name: "Speaking Practice", url: "https://play.google.com/store/apps/details?id=com.rocketraven.ieltsapp&hl=en_US", note: "IELTS speaking practice app.", types: ["Apps"] },
  { name: "Stimuler", url: "https://play.google.com/store/apps/details?id=com.stimuler&hl=id", note: "Speaking practice app.", types: ["Apps"] },


  { name: "Discord Global", url: "https://discord.gg/ielts-prep-868524158743633981", note: "IELTS prep Discord community.", types: ["Group"] },
  { name: "Speaking di Perpusnas", url: "https://chat.whatsapp.com/Fu6o88wtIre2Z53OADhfv7", note: "WhatsApp speaking group.", types: ["Group"] },

  { name: "Keino Campbell - Udemy", url: "https://www.udemy.com/course/ielts-band-7-preparation-course/", note: "IELTS Band 7 preparation course.", types: ["Course"] },
  { name: "Mr. Campbell", url: "https://docs.google.com/spreadsheets/d/1Pu36PYM4tcLNHNmTRyUKy45EDjliZ9jL39HIXkJObWg/edit?usp=sharing", note: "Mr. Campbell resource spreadsheet.", types: ["Course"] },
  { name: "Pare Academy English", url: "https://linktr.ee/pareacademyenglish", note: "Pare Academy course links (more pages linked from there).", types: ["Course"] },
  { name: "Spreadsheet", url: "https://docs.google.com/spreadsheets/d/1ta-6bxh5DZhMqkWh_uv8G-4aMoQDbmpTHkDk77WUaFs/edit?usp=sharing", note: "Shared IELTS resource spreadsheet.", types: ["Course"] },

  { name: "BBC News Podcast", url: "https://www.bbc.co.uk/programmes/p02nq0gn/episodes/downloads", note: "BBC news podcast episodes.", types: ["Listening"] },
  { name: "Daily Dictation", url: "https://dailydictation.com/", note: "Daily dictation listening practice.", types: ["Listening"] },
  { name: "IELTS Podcast", url: "https://www.ieltspodcast.com/", note: "IELTS-focused podcast lessons.", types: ["Listening"] },
  { name: "IELTS with Fiona", url: "https://ieltsetc.com/", note: "IELTS lessons and listening resources.", types: ["Listening"] },
  { name: "TED Talks", url: "https://www.ted.com/talks", note: "Talks for listening and ideas.", types: ["Listening"] },
  { name: "YouTube listening practice", url: "https://www.youtube.com/watch?v=ozWHr7tLORI", note: "YouTube listening practice video.", types: ["Listening"] },
  { name: "The IELTS Listening Test", url: "https://www.youtube.com/@TheIELTSListeningTest", note: "YouTube channel for listening practice.", types: ["Listening"] },

  { name: "British Council", url: "https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-practice-tests", note: "Free official practice tests.", types: ["Mock tests"] },
  { name: "Crack IELTS with ROB", url: "https://crackieltswithrob.com/", note: "IELTS practice and mock materials.", types: ["Mock tests"] },
  { name: "E2 Test Prep", url: "https://www.e2language.com/ielts", note: "IELTS prep and mock practice.", types: ["Mock tests"] },
  { name: "edX IELTS", url: "https://learning.edx.org/course/course-v1:UQx+IELTSx+1T2022/home", note: "IELTS course on edX.", types: ["Mock tests"] },
  { name: "IDP Indonesia", url: "https://ielts.idp.com/indonesia/prepare/academic-writing", note: "IDP IELTS preparation resources.", types: ["Mock tests"] },
  { name: "IELTS Buddy", url: "https://www.ieltsbuddy.com/", note: "Free IELTS lessons and practice.", types: ["Mock tests"] },
  { name: "IELTS Cathoven", url: "https://ielts.cathoven.com/ielts/dashboard", note: "IELTS practice dashboard.", types: ["Mock tests"] },
  { name: "IELTS Focus", url: "https://ieltsfocus.com/", note: "IELTS lessons and practice.", types: ["Mock tests"] },
  { name: "IELTS Hiatlaz", url: "https://test.hiatlaz.com/", note: "IELTS mock test platform.", types: ["Mock tests"] },
  { name: "IELTS Liz", url: "https://ieltsliz.com/", note: "Lessons, tips, and practice.", types: ["Mock tests"] },
  { name: "IELTS Online Test", url: "https://ieltsonlinetests.com/ielts-exam-library", note: "Online IELTS exam library.", types: ["Mock tests"] },
  { name: "IELTS Simon", url: "https://ielts-simon.study/", note: "IELTS lessons and practice.", types: ["Mock tests"] },
  { name: "IELTS Up", url: "https://ielts-up.com/", note: "IELTS practice exercises.", types: ["Mock tests"] },
  { name: "IELTS Worldly", url: "https://www.ieltsworldly.com/", note: "IELTS resources and practice.", types: ["Mock tests"] },
  { name: "Lingo Labs", url: "https://p21.lingolabs.id/", note: "IELTS practice platform.", types: ["Mock tests"] },
  { name: "Magoosh", url: "https://ielts.magoosh.com/", note: "IELTS prep and practice.", types: ["Mock tests"] },

  { name: "Academic Phrasebank", url: "https://www.phrasebank.manchester.ac.uk/", note: "Academic phrases for writing.", types: ["Paraphrase"] },
  { name: "Thesaurus", url: "https://www.thesaurus.com/", note: "Find synonyms and alternatives.", types: ["Paraphrase"] },
  { name: "Purdue OWL Transitions", url: "https://owl.purdue.edu/owl/general_writing/mechanics/transitions_and_transitional_devices/transitional_devices.html", note: "Transition words and devices.", types: ["Paraphrase"] },
  { name: "UW Writing Transitions", url: "https://writing.wisc.edu/handbook/transitions/", note: "Guide to transition phrases.", types: ["Paraphrase"] },

  { name: "BBC Learning English", url: "https://www.bbc.co.uk/learningenglish/", note: "Reading and English learning resources.", types: ["Reading"] },
  { name: "How to do IELTS", url: "https://howtodoielts.com/", note: "IELTS reading and study guides.", types: ["Reading"] },

  { name: "Cue Card IELTS", url: "https://www.ieltscuecard.com/", note: "Speaking cue cards and samples.", types: ["Speaking"] },
  { name: "English Current", url: "https://www.englishcurrent.com/", note: "English lessons and speaking topics.", types: ["Speaking"] },
  { name: "English Speaking Success", url: "https://www.youtube.com/@EnglishSpeakingSuccess", note: "Speaking tips on YouTube.", types: ["Speaking", "YouTube"] },
  { name: "Free4Talk", url: "https://www.free4talk.com/", note: "Practice speaking with people online.", types: ["Speaking"] },
  { name: "IELTS Advantage", url: "https://www.youtube.com/@Ieltsadvantage", note: "IELTS tips (speaking and more).", types: ["Speaking", "YouTube"] },
  { name: "IELTS Blog", url: "https://www.ielts-blog.com/", note: "IELTS tips, samples, and practice.", types: ["Speaking"] },
  { name: "IELTS Jacky Speaking Q&A", url: "https://www.ieltsjacky.com/support-files/buildingsspeakingqanda.pdf", note: "Speaking Q&A PDF.", types: ["Speaking"] },
  { name: "Episoden", url: "https://www.episoden.com/", note: "Video chat for speaking practice.", types: ["Speaking"] },
  { name: "Speechace", url: "https://www.speechace.com/", note: "AI speaking and pronunciation feedback.", types: ["Speaking"] },

  { name: "Avidx", url: "https://practice.avidx.app/home", note: "Writing practice platform.", types: ["Writing"] },
  { name: "Engnovate", url: "https://engnovate.com/writing-improvement-exercises/", note: "Writing improvement exercises.", types: ["Writing"] },
  { name: "IELTS Writing Checker", url: "https://ielts69.com/check-ielts-writing-evaluation-and-correction-service", note: "Writing evaluation service.", types: ["Writing"] },
  { name: "Write & Improve", url: "https://writeandimprove.com/", note: "Get feedback on your writing.", types: ["Writing"] },
  { name: "Writing9", url: "https://writing9.com/", note: "IELTS writing checker and samples.", types: ["Writing"] },
  { name: "IELTS Info (Writing)", url: "https://www.ielts-writing.info/EXAM/", note: "IELTS Writing exam guide and sample answers.", types: ["Writing"] },

  { name: "Asad Yaqub IELTS", url: "https://www.youtube.com/results?search_query=Asad+Yaqub+IELTS", note: "IELTS lessons on YouTube.", types: ["YouTube"] },
  { name: "BestMyTest", url: "https://www.youtube.com/@BestMyTest", note: "IELTS prep videos.", types: ["YouTube"] },
  { name: "Fastrack IELTS", url: "https://www.youtube.com/@FasTrackIELTS", note: "IELTS tips and lessons.", types: ["YouTube"] },
  { name: "Success with IELTS", url: "https://www.youtube.com/@SuccesswithIELTS", note: "IELTS lessons on YouTube.", types: ["YouTube"] },
];

// Cost and level, reviewed Dec 2026. "Free + paid" means a useful free tier with paid extras.
const META: Record<string, [Cost, string]> = {
  "DORS.AI": ["Free + paid", "All levels"],
  "EFSET": ["Free", "All levels"],
  "ELSA": ["Free + paid", "All levels"],
  "IELTS Vocab": ["Free + paid", "B1+"],
  "Miracle FunBox - BBC": ["Free", "All levels"],
  "Speaking Practice": ["Free + paid", "B1+"],
  "Stimuler": ["Free + paid", "All levels"],
  "Discord Global": ["Free", "All levels"],
  "Speaking di Perpusnas": ["Free", "All levels"],
  "Keino Campbell - Udemy": ["Paid", "B1+"],
  "Mr. Campbell": ["Free", "B1+"],
  "Pare Academy English": ["Free + paid", "All levels"],
  "Spreadsheet": ["Free", "All levels"],
  "BBC News Podcast": ["Free", "B2+"],
  "Daily Dictation": ["Free", "All levels"],
  "IELTS Podcast": ["Free + paid", "B1+"],
  "IELTS with Fiona": ["Free + paid", "B1+"],
  "TED Talks": ["Free", "B2+"],
  "YouTube listening practice": ["Free", "B1+"],
  "The IELTS Listening Test": ["Free", "B1+"],
  "British Council": ["Free", "All levels"],
  "Crack IELTS with ROB": ["Free + paid", "B1+"],
  "E2 Test Prep": ["Free + paid", "B1+"],
  "edX IELTS": ["Free + paid", "B1+"],
  "IDP Indonesia": ["Free", "All levels"],
  "IELTS Buddy": ["Free", "B1+"],
  "IELTS Cathoven": ["Free + paid", "All levels"],
  "IELTS Focus": ["Free", "B1+"],
  "IELTS Hiatlaz": ["Free + paid", "B1+"],
  "IELTS Liz": ["Free + paid", "B1+"],
  "IELTS Online Test": ["Free + paid", "B1+"],
  "IELTS Simon": ["Free + paid", "B2+"],
  "IELTS Up": ["Free", "B1+"],
  "IELTS Worldly": ["Free + paid", "B1+"],
  "Lingo Labs": ["Free + paid", "B1+"],
  "Magoosh": ["Free + paid", "B1+"],
  "Academic Phrasebank": ["Free", "B2+"],
  "Thesaurus": ["Free", "All levels"],
  "Purdue OWL Transitions": ["Free", "B1+"],
  "UW Writing Transitions": ["Free", "B1+"],
  "BBC Learning English": ["Free", "All levels"],
  "How to do IELTS": ["Free + paid", "B1+"],
  "Cue Card IELTS": ["Free", "B1+"],
  "English Current": ["Free", "All levels"],
  "English Speaking Success": ["Free", "B1+"],
  "Free4Talk": ["Free", "All levels"],
  "IELTS Advantage": ["Free + paid", "B1+"],
  "IELTS Blog": ["Free + paid", "B1+"],
  "IELTS Jacky Speaking Q&A": ["Free", "B1+"],
  "Episoden": ["Free", "All levels"],
  "Speechace": ["Free + paid", "All levels"],
  "Avidx": ["Free + paid", "B1+"],
  "Engnovate": ["Free", "B1+"],
  "IELTS Writing Checker": ["Free + paid", "B1+"],
  "Write & Improve": ["Free", "All levels"],
  "Writing9": ["Free + paid", "B1+"],
  "IELTS Info (Writing)": ["Free", "B1+"],
  "Asad Yaqub IELTS": ["Free", "B1+"],
  "BestMyTest": ["Free", "B1+"],
  "Fastrack IELTS": ["Free", "B1+"],
  "Success with IELTS": ["Free", "B1+"],
};
for (const r of resources) {
  const m = META[r.name];
  if (m) { r.cost = m[0]; r.level = m[1]; }
}

// Update this date whenever the list is reviewed.
const LAST_CHECKED_NOTE = "List updated Dec 2026";

const allTypes = ["All", ...Array.from(new Set(resources.flatMap((r) => r.types))).sort()];

export default function ResourcesPage() {
  const lang = useLang();
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState("All");
  const [freeOnly, setFreeOnly] = useState(false);
  const tAll = t("all", lang);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      const matchesType = activeType === "All" || r.types.includes(activeType);
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q) ||
        r.types.some((t) => t.toLowerCase().includes(q)) ||
        r.url.toLowerCase().includes(q);
      return matchesType && matchesQuery && (!freeOnly || r.cost === "Free");
    });
  }, [query, activeType, freeOnly]);

  const grouped = useMemo(() => {
    const order = allTypes.filter((t) => t !== "All");
    const map = new Map<string, Resource[]>();
    for (const t of order) map.set(t, []);
    for (const r of filtered) {
      const primary = r.types.find((t) => (activeType === "All" ? true : t === activeType)) || r.types[0];
      // when filtering All, place in primary type (first) to avoid duplicates
      const bucket = activeType === "All" ? r.types[0] : primary;
      if (!map.has(bucket)) map.set(bucket, []);
      map.get(bucket)!.push(r);
    }
    return Array.from(map.entries()).filter(([, items]) => items.length > 0);
  }, [filtered, activeType]);

  return (
    <div className="flex flex-1 flex-col gap-4 pt-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("resourcesList", lang)}</h1>
        <p className="text-sm text-muted-foreground">{t("resourcesSubtitle", lang)}</p>
      </div>

      <div className="flex flex-col gap-3">
        <Input
          placeholder={t("searchResources", lang)}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {allTypes.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveType(t)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                activeType === t
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground hover:bg-muted"
              }`}
            >
              {t === "All" ? tAll : t}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={freeOnly}
            onClick={() => setFreeOnly((v) => !v)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${freeOnly ? "border-emerald-600 bg-emerald-600 text-white" : "bg-background hover:bg-muted"}`}
          >
            {lang === "id" ? "Hanya gratis" : "Free only"}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{LAST_CHECKED_NOTE} · {filtered.length} {filtered.length === 1 ? t("resourceShown", lang) : t("resourcesShown", lang)}</p>
      </div>

      {grouped.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noResources", lang)}</p>
      ) : (
        grouped.map(([type, items]) => (
          <div key={type} className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{type}</h2>
            <ul className="grid gap-2 md:grid-cols-2">
              {items.map((r) => (
                <li key={`${r.name}-${r.url}`} className="rounded-lg border bg-card px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {r.name}
                    </a>
                    <div className="flex shrink-0 flex-wrap justify-end gap-1">
                      {r.types.map((t) => (
                        <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{r.note}</p>
                  {(r.cost || r.level) && (
                    <p className="mt-2 flex flex-wrap gap-2 text-xs">
                      {r.cost && (
                        <span className={r.cost === "Free" ? "text-emerald-700 dark:text-emerald-400" : r.cost === "Paid" ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground"}>
                          {lang === "id" ? ({ "Free": "Gratis", "Free + paid": "Gratis + berbayar", "Paid": "Berbayar" } as const)[r.cost] : r.cost}
                        </span>
                      )}
                      {r.level && <span className="text-muted-foreground">· {r.level === "All levels" && lang === "id" ? "Semua level" : r.level}</span>}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
