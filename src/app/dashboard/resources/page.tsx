"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLang } from "@/hooks/use-lang";
import { t } from "@/lib/i18n";

type Resource = {
  name: string;
  url: string;
  note: string;
  types: string[];
};

const resources: Resource[] = [
  { name: "DORS.AI", url: "https://www.dors.ai/en/", note: "AI tool for practice.", types: ["Apps"] },
  { name: "EFSET", url: "https://www.efset.org/", note: "Free English level test.", types: ["Apps"] },
  { name: "ELSA", url: "https://elsaspeak.com/en/ai/", note: "Speaking and pronunciation app.", types: ["Apps"] },
  { name: "IELTS Vocab", url: "https://play.google.com/store/apps/details?id=com.youredu.gurulango_ielts_vocab", note: "IELTS vocabulary app.", types: ["Apps"] },
  { name: "Miracle FunBox - BBC", url: "https://play.google.com/store/apps/dev?id=8590410519543928991&hl=id", note: "BBC learning apps collection.", types: ["Apps"] },
  { name: "Speaking Practice", url: "https://play.google.com/store/apps/details?id=com.rocketraven.ieltsapp&hl=en_US", note: "IELTS speaking practice app.", types: ["Apps"] },
  { name: "Stimuler", url: "https://play.google.com/store/apps/details?id=com.stimuler&hl=id", note: "Speaking practice app.", types: ["Apps"] },

  { name: "The Official Cambridge Guide to IELTS", url: "https://drive.google.com/drive/u/0/folders/1uBlbrV1vzMNNrmEOC6QGiEy0c62Ncrp1", note: "Cambridge guide materials (Google Drive).", types: ["Google Drive"] },

  { name: "Discord Global", url: "https://discord.gg/ielts-prep-868524158743633981", note: "IELTS prep Discord community.", types: ["Group"] },
  { name: "Speaking di Perpusnas", url: "https://chat.whatsapp.com/Fu6o88wtIre2Z53OADhfv7", note: "WhatsApp speaking group.", types: ["Group"] },

  { name: "Keino Campbell - Udemy", url: "https://www.udemy.com/course/ielts-band-7-preparation-course/learn/lecture/44424672#announcements", note: "IELTS Band 7 preparation course.", types: ["Course"] },
  { name: "Mr. Campbell", url: "https://docs.google.com/spreadsheets/d/1Pu36PYM4tcLNHNmTRyUKy45EDjliZ9jL39HIXkJObWg/edit?usp=sharing", note: "Mr. Campbell resource spreadsheet.", types: ["Course"] },
  { name: "Pare Academy English (Linktree)", url: "https://linktr.ee/pareacademyenglish", note: "Pare Academy English links.", types: ["Course"] },
  { name: "Pare Academy English 2", url: "https://linktr.ee/pareacademy2", note: "Pare Academy English links (2).", types: ["Course"] },
  { name: "Pare Academy English 3", url: "https://linktr.ee/pareacademy3", note: "Pare Academy English links (3).", types: ["Course"] },
  { name: "Spreadsheet", url: "https://docs.google.com/spreadsheets/d/1ta-6bxh5DZhMqkWh_uv8G-4aMoQDbmpTHkDk77WUaFs/edit?usp=sharing", note: "Shared IELTS resource spreadsheet.", types: ["Course"] },

  { name: "BBC News Podcast", url: "https://www.bbc.co.uk/programmes/p02nq0gn/episodes/downloads", note: "BBC news podcast episodes.", types: ["Listening"] },
  { name: "Cambridge Listening", url: "https://ieltstrainingonline.com/cambridge-practice-tests-for-ielts-listening/", note: "Cambridge IELTS listening practice tests.", types: ["Listening"] },
  { name: "Daily Dictation", url: "https://dailydictation.com/", note: "Daily dictation listening practice.", types: ["Listening"] },
  { name: "IELTS Podcast", url: "https://www.ieltspodcast.com/", note: "IELTS-focused podcast lessons.", types: ["Listening"] },
  { name: "IELTS with Fiona", url: "https://ieltsetc.com/", note: "IELTS lessons and listening resources.", types: ["Listening"] },
  { name: "Ted Talks", url: "https://www.ted.com/talks", note: "Talks for listening and ideas.", types: ["Listening"] },
  { name: "Youtube Listening Practices", url: "https://www.youtube.com/watch?v=ozWHr7tLORI", note: "YouTube listening practice video.", types: ["Listening"] },
  { name: "The IELTS Listening Test", url: "https://www.youtube.com/@TheIELTSListeningTest", note: "YouTube channel for listening practice.", types: ["Listening"] },

  { name: "British Council", url: "https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-practice-tests", note: "Free official practice tests.", types: ["Mockup"] },
  { name: "Crack IELTS with ROB", url: "https://crackieltswithrob.com/", note: "IELTS practice and mock materials.", types: ["Mockup"] },
  { name: "E2 Test Prep", url: "https://www.e2language.com/ielts", note: "IELTS prep and mock practice.", types: ["Mockup"] },
  { name: "edX IELTS", url: "https://learning.edx.org/course/course-v1:UQx+IELTSx+1T2022/home", note: "IELTS course on edX.", types: ["Mockup"] },
  { name: "IDP Indonesia", url: "https://ielts.idp.com/indonesia/prepare/academic-writing", note: "IDP IELTS preparation resources.", types: ["Mockup"] },
  { name: "IELTS Buddy", url: "https://www.ieltsbuddy.com/", note: "Free IELTS lessons and practice.", types: ["Mockup"] },
  { name: "IELTS Cathoven", url: "https://ielts.cathoven.com/ielts/dashboard", note: "IELTS practice dashboard.", types: ["Mockup"] },
  { name: "IELTS Focus", url: "https://ieltsfocus.com/", note: "IELTS lessons and practice.", types: ["Mockup"] },
  { name: "IELTS Hiatlaz", url: "https://test.hiatlaz.com/", note: "IELTS mock test platform.", types: ["Mockup"] },
  { name: "IELTS Liz", url: "https://ieltsliz.com/", note: "Lessons, tips, and practice.", types: ["Mockup"] },
  { name: "IELTS Online Test", url: "https://ieltsonlinetests.com/ielts-exam-library", note: "Online IELTS exam library.", types: ["Mockup"] },
  { name: "IELTS Simon", url: "https://ielts-simon.study/", note: "IELTS lessons and practice.", types: ["Mockup"] },
  { name: "IELTS Up", url: "https://ielts-up.com/", note: "IELTS practice exercises.", types: ["Mockup"] },
  { name: "IELTS Worldly", url: "https://www.ieltsworldly.com/", note: "IELTS resources and practice.", types: ["Mockup"] },
  { name: "Lingo Labs", url: "https://p21.lingolabs.id/", note: "IELTS practice platform.", types: ["Mockup"] },
  { name: "Magoosh", url: "https://ielts.magoosh.com/", note: "IELTS prep and practice.", types: ["Mockup"] },
  { name: "Practice Online (Cambridge IELTS)", url: "https://practicepteonline.com/cambridge-ielts-1-13-tests/", note: "Cambridge IELTS practice tests.", types: ["Mockup"] },

  { name: "Academic Phrasebank", url: "https://www.phrasebank.manchester.ac.uk/", note: "Academic phrases for writing.", types: ["Paraphrase"] },
  { name: "Thesaurus", url: "https://www.thesaurus.com/", note: "Find synonyms and alternatives.", types: ["Paraphrase"] },
  { name: "Purdue OWL Transitions", url: "https://owl.purdue.edu/owl/general_writing/mechanics/transitions_and_transitional_devices/transitional_devices.html", note: "Transition words and devices.", types: ["Paraphrase"] },
  { name: "UW Writing Transitions", url: "https://writing.wisc.edu/handbook/transitions/", note: "Guide to transition phrases.", types: ["Paraphrase"] },

  { name: "BBC Learning English", url: "https://www.bbc.co.uk/learningenglish/", note: "Reading and English learning resources.", types: ["Reading"] },
  { name: "How to do IELTS", url: "https://howtodoielts.com/", note: "IELTS reading and study guides.", types: ["Reading"] },

  { name: "Bot Speaking (Existor)", url: "http://www.existor.com/", note: "Chat bot for speaking practice.", types: ["Speaking"] },
  { name: "Cue Card IELTS", url: "https://www.ieltscuecard.com/", note: "Speaking cue cards and samples.", types: ["Speaking"] },
  { name: "English Current", url: "https://www.englishcurrent.com/", note: "English lessons and speaking topics.", types: ["Speaking"] },
  { name: "English Speaking Success", url: "https://www.youtube.com/@EnglishSpeakingSuccess", note: "Speaking tips on YouTube.", types: ["Speaking", "Youtube"] },
  { name: "Free4Talk", url: "https://www.free4talk.com/", note: "Practice speaking with people online.", types: ["Speaking"] },
  { name: "IELTS Advantage", url: "https://www.youtube.com/@Ieltsadvantage", note: "IELTS tips (speaking and more).", types: ["Speaking", "Youtube"] },
  { name: "IELTS Blog", url: "https://www.ielts-blog.com/", note: "IELTS tips, samples, and practice.", types: ["Speaking"] },
  { name: "IELTS Jacky Speaking Q&A", url: "https://www.ieltsjacky.com/support-files/buildingsspeakingqanda.pdf", note: "Speaking Q&A PDF.", types: ["Speaking"] },
  { name: "Episoden", url: "https://www.episoden.com/", note: "Video chat for speaking practice.", types: ["Speaking"] },
  { name: "Speechace", url: "https://www.speechace.com/", note: "AI speaking and pronunciation feedback.", types: ["Speaking"] },

  { name: "Avidx", url: "https://practice.avidx.app/home", note: "Writing practice platform.", types: ["Writing"] },
  { name: "Engnovate", url: "https://engnovate.com/writing-improvement-exercises/", note: "Writing improvement exercises.", types: ["Writing"] },
  { name: "IELTS Writing Checker", url: "https://ielts69.com/check-ielts-writing-evaluation-and-correction-service", note: "Writing evaluation service.", types: ["Writing"] },
  { name: "Write & Improve", url: "https://writeandimprove.com/", note: "Get feedback on your writing.", types: ["Writing"] },
  { name: "Writing9", url: "https://writing9.com/", note: "IELTS writing checker and samples.", types: ["Writing"] },
  { name: "IELTS Info (Writing)", url: "https://www.ielts-writing.info/EXAM/", note: "IELTS writing/listening exam info.", types: ["Writing"] },

  { name: "Asad Yaqub IELTS", url: "https://www.ieltsjacky.com/support-files/buildingsspeakingqanda.pdf", note: "IELTS YouTube/resource link.", types: ["Youtube"] },
  { name: "BestMyTest", url: "https://www.youtube.com/@BestMyTest", note: "IELTS prep videos.", types: ["Youtube"] },
  { name: "Fastrack IELTS", url: "https://www.youtube.com/@FasTrackIELTS", note: "IELTS tips and lessons.", types: ["Youtube"] },
  { name: "Success with IELTS", url: "https://www.youtube.com/@SuccesswithIELTS", note: "IELTS lessons on YouTube.", types: ["Youtube"] },
];

const allTypes = ["All", ...Array.from(new Set(resources.flatMap((r) => r.types))).sort()];

export default function ResourcesPage() {
  const lang = useLang();
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState("All");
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
      return matchesType && matchesQuery;
    });
  }, [query, activeType]);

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
        </div>
        <p className="text-xs text-muted-foreground">{filtered.length} {filtered.length === 1 ? t("resourceShown", lang) : t("resourcesShown", lang)}</p>
      </div>

      {grouped.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noResources", lang)}</p>
      ) : (
        grouped.map(([type, items]) => (
          <div key={type} className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{type}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((r) => (
                <Card key={`${r.name}-${r.url}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">
                        {r.url ? (
                          <a href={r.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                            {r.name}
                          </a>
                        ) : (
                          <span>{r.name}</span>
                        )}
                      </CardTitle>
                      <div className="flex shrink-0 flex-wrap gap-1 justify-end">
                        {r.types.map((t) => (
                          <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{r.note}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
