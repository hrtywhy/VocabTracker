"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/use-lang";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Flame, RotateCcw, Settings2 } from "lucide-react";
import {
  buildPlan, getCampbellState, saveCampbellSettings, toggleTask, markLectureComplete, rescheduleTask, addScore,
  getStudyStreak, skillColor, formatDateLabel, shortDate, monthLabel, addDaysPublic,
  type PlannedDay, type DayTask,
} from "@/lib/campbell-store";
import { CAMPBELL_SECTIONS, getAcademicCurriculum, type CampbellSkill } from "@/content/campbell-curriculum";
import { todayKey } from "@/lib/study-store";

const SKILLS: CampbellSkill[] = ["Listening", "Reading", "Writing", "Speaking"];
const WEEKDAYS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function mondayOf(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return todayKey(d);
}
function sameMonth(a: string, b: string) { return a.slice(0,7) === b.slice(0,7); }

export type PlannerView = "dashboard" | "calendar" | "progress";

/**
 * The course planner, split by place:
 *  - "dashboard": plan summary, daily checklist and up next (main dashboard)
 *  - "calendar":  monthly calendar, weekly agenda and the selected day's checklist (Calendar page)
 *  - "progress":  progress stats, scores and the curriculum (Progress page)
 */
export function IeltsStudyPlanner({ view = "dashboard" }: { view?: PlannerView }) {
  const { user } = useAuth();
  const lang = useLang();
  const uid = user?.uid || "";
  const [tick, setTick] = useState(0);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [weekStart, setWeekStart] = useState(mondayOf(todayKey()));
  const [monthCursor, setMonthCursor] = useState(todayKey().slice(0,7) + "-01");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(todayKey());
  const [scoreSkill, setScoreSkill] = useState<CampbellSkill | "Overall">("Overall");
  const [scoreLabel, setScoreLabel] = useState("");
  const [scoreValue, setScoreValue] = useState("");

  const plan = useMemo(() => { if (!uid) return null; return buildPlan(uid); }, [uid, tick]);
  const state = plan?.state;
  const days = plan?.days || [];
  const byDate = plan?.byDate || {};

  useEffect(() => { setWeekStart(mondayOf(selectedDate)); setMonthCursor(selectedDate.slice(0,7)+"-01"); }, [selectedDate]);

  if (!user || !plan || !state) {
    return <div className="p-6 text-sm text-muted-foreground">{lang === "id" ? "Memuat..." : "Loading..."}</div>;
  }

  const curriculum = getAcademicCurriculum(state.settings.includeComputerBased);
  const allTasks = Object.values(state.tasks);
  const completedTasks = allTasks.filter((t)=>t.completed);
  const remainingTasks = allTasks.filter((t)=>!t.completed);
  const overallPct = allTasks.length ? Math.round((completedTasks.length / allTasks.length) * 100) : 0;
  const completedLecturesCount = curriculum.filter((l)=>state.completedLectures[l.id]).length;
  const totalLectures = curriculum.length;
  const lecturePct = totalLectures ? Math.round((completedLecturesCount / totalLectures) * 100) : 0;

  const today = todayKey();
  const todayPlan = byDate[today] || { date: today, isRest: new Date(today+"T00:00:00").getDay()===0, tasks: [], totalMinutes: 0 } as PlannedDay;
  const selectedPlan = byDate[selectedDate] || { date: selectedDate, isRest: new Date(selectedDate+"T00:00:00").getDay()===0, tasks: [], totalMinutes: 0 } as PlannedDay;

  // next unfinished task
  const nextTask = remainingTasks.sort((a,b)=>a.date.localeCompare(b.date) || a.lectureNumber-b.lectureNumber)[0];
  const currentLecture = curriculum.find((l)=>l.id === state.settings.currentLectureId) || curriculum.find((l)=>!state.completedLectures[l.id]);

  // weekly completion
  const weekDates = Array.from({length:7}, (_,i)=>addDaysPublic(weekStart,i));
  const weekTasks = allTasks.filter((t)=>weekDates.includes(t.date));
  const weekDone = weekTasks.filter((t)=>t.completed).length;
  const weekPct = weekTasks.length ? Math.round((weekDone/weekTasks.length)*100) : 0;
  const streak = getStudyStreak(allTasks);

  // skill progress
  const skillStats = SKILLS.map((skill) => {
    const st = allTasks.filter((t)=>t.skill===skill);
    const done = st.filter((t)=>t.completed).length;
    return { skill, done, total: st.length, pct: st.length ? Math.round((done/st.length)*100) : 0 };
  });

  // study hours
  const doneMinutes = completedTasks.reduce((n,t)=>n+t.minutes,0);

  const refresh = () => setTick((n)=>n+1);
  const onToggleTask = (id: string) => { toggleTask(uid, id); refresh(); };
  const onToggleLecture = (id: string, done: boolean) => { markLectureComplete(uid, id, done); refresh(); };
  const onReschedule = () => {
    if (!rescheduleId) return;
    rescheduleTask(uid, rescheduleId, rescheduleDate);
    setRescheduleId(null);
    toast.success(lang === "id" ? "Tugas dijadwalkan ulang." : "Task rescheduled.");
    refresh();
  };

  const onSaveSettings = (patch: Partial<typeof state.settings>) => {
    saveCampbellSettings(uid, patch);
    toast.success(lang === "id" ? "Pengaturan disimpan." : "Settings saved.");
    refresh();
  };

  const onAddScore = () => {
    const val = Number(scoreValue);
    if (!scoreLabel.trim() || !Number.isFinite(val)) { toast.error(lang === "id" ? "Isi label dan skor." : "Enter a label and score."); return; }
    addScore(uid, { skill: scoreSkill, label: scoreLabel.trim(), score: val });
    setScoreLabel(""); setScoreValue(""); refresh();
    toast.success(lang === "id" ? "Skor disimpan." : "Score saved.");
  };

  // month grid
  const monthStart = monthCursor;
  const monthFirst = new Date(monthStart + "T00:00:00");
  const monthStartWeekday = (monthFirst.getDay() + 6) % 7; // Mon=0
  const gridStart = addDaysPublic(monthStart, -monthStartWeekday);
  const monthCells = Array.from({length: 42}, (_,i)=>addDaysPublic(gridStart, i));

  const weekdays = lang === "id" ? WEEKDAYS_ID : WEEKDAYS_EN;

  const statusBadge = (t: DayTask) => t.completed ? <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300">{lang==="id"?"Selesai":"Done"}</Badge> : <Badge variant="outline" className="text-muted-foreground">{lang==="id"?"Belum":"To do"}</Badge>;


  const settingsButton = (
          <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
            <DialogTrigger asChild><Button variant="outline" size="sm"><Settings2 className="mr-2 h-4 w-4" />{lang==="id"?"Pengaturan":"Settings"}</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{lang==="id"?"Pengaturan rencana":"Plan settings"}</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid gap-2">
                <Label>{lang==="id"?"Tanggal mulai":"Start date"}</Label>
                <Input type="date" value={state.settings.startDate} onChange={(e)=>onSaveSettings({startDate: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label>{lang==="id"?"Tanggal ujian (opsional)":"Exam date (optional)"}</Label>
                <Input type="date" value={state.settings.examDate} onChange={(e)=>onSaveSettings({examDate: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>{lang==="id"?"Target band":"Target band"}</Label>
                  <Select value={state.settings.targetBand} onValueChange={(v)=>onSaveSettings({targetBand:v})}>
                    <SelectTrigger aria-label={lang==="id"?"Target band":"Target band"}><SelectValue /></SelectTrigger>
                    <SelectContent>{["5.5","6.0","6.5","7.0","7.5","8.0"].map((b)=><SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>{lang==="id"?"Menit/hari":"Minutes/day"}</Label>
                  <Input type="number" min={30} max={180} value={state.settings.minutesPerDay} onChange={(e)=>onSaveSettings({minutesPerDay: Number(e.target.value)})} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>{lang==="id"?"Posisi saat ini (lecture anchor)":"Current position (lecture anchor)"}</Label>
                <Select value={state.settings.currentLectureId} onValueChange={(v)=>onSaveSettings({currentLectureId:v})}>
                  <SelectTrigger aria-label={lang==="id"?"Posisi saat ini":"Current position"}><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {curriculum.map((l)=><SelectItem key={l.id} value={l.id}>L{l.lecture}: {l.title.slice(0,60)}</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{lang==="id"?"Rencana akan dilanjutkan dari lecture ini.":"The plan continues from this lecture."}</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={state.settings.includeComputerBased} onCheckedChange={(v)=>onSaveSettings({includeComputerBased: !!v})} />
                {lang==="id"?"Saya ikut IELTS Computer-Based (tampilkan bagian CBT)":"I will take Computer-Based IELTS (show CBT section)"}
              </label>
              <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                {lang==="id"?"Profil: IELTS Academic, target 6.5, semua skill, 60 menit/hari, 6 hari/minggu, Minggu istirahat. General Training tidak dijadwalkan.":"Profile: IELTS Academic, target 6.5, all skills, 60 min/day, 6 days/week, Sunday rest. General Training is excluded."}
              </div>
            </div>
          </DialogContent>
        </Dialog>
  );

  const sectionHeader = (title: string, subtitle: string) => (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {settingsButton}
    </div>
  );

  if (view === "calendar") {
    return (
      <div className="flex flex-col gap-6">
        {sectionHeader(lang==="id"?"Kalender belajar":"Study calendar", lang==="id"?"Jadwal kursusmu per bulan dan per minggu. Pilih tanggal untuk melihat tugasnya.":"Your course schedule by month and week. Pick a date to see its tasks.")}
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Card className="rounded-3xl border bg-card shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Kalender bulanan":"Monthly calendar"}</CardTitle>
                    <p className="text-sm text-muted-foreground">{monthLabel(monthCursor, lang)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Sebelumnya":"Previous"} onClick={()=>setMonthCursor(addDaysPublic(monthCursor.slice(0,7)+"-01", -1).slice(0,7)+"-01")}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Berikutnya":"Next"} onClick={()=>{ const d=new Date(monthCursor+"T00:00:00"); d.setMonth(d.getMonth()+1); setMonthCursor(todayKey(d).slice(0,7)+"-01"); }}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
                  {weekdays.map((w)=> <div key={w} className="py-2">{w}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {monthCells.map((date) => {
                    const day = byDate[date];
                    const inMonth = sameMonth(date, monthCursor);
                    const isToday = date === today;
                    const isSelected = date === selectedDate;
                    const isRest = day?.isRest ?? (new Date(date+"T00:00:00").getDay()===0);
                    const done = day?.tasks.length ? day.tasks.every(t=>t.completed) : false;
                    const hasTasks = (day?.tasks.length || 0) > 0;
                    return (
                      <button key={date} onClick={()=>setSelectedDate(date)} className={`min-h-[84px] rounded-lg border p-1.5 text-left transition-colors ${isSelected?"border-indigo-300 bg-indigo-50/60 dark:border-indigo-800 dark:bg-indigo-950/20":"border-transparent hover:border-border hover:bg-muted/30"} ${!inMonth?"opacity-45":""}`}>
                        <div className="flex items-center justify-between">
                          <span className={`text-xs ${isToday?"flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white":"text-muted-foreground"}`}>{Number(date.slice(8,10))}</span>
                          {isRest && <span className="text-xs text-muted-foreground">{lang==="id"?"Off":"Rest"}</span>}
                        </div>
                        <div className="mt-2 space-y-1">
                          {day?.primarySkill && hasTasks && <div className={`truncate rounded px-1 py-0.5 text-xs ${skillColor(day.primarySkill).bg}`}>{day.primarySkill}</div>}
                          {hasTasks && <div className="flex items-center gap-1 text-xs text-muted-foreground"><span className={`h-1.5 w-1.5 rounded-full ${done?"bg-emerald-500":"bg-slate-300"}`} />{day!.tasks.filter(t=>t.completed).length}/{day!.tasks.length}</div>}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  {SKILLS.map((sk)=><span key={sk} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${skillColor(sk).dot}`} />{sk}</span>)}
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-300" />{lang==="id"?"Minggu istirahat":"Sunday rest"}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border bg-card shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Agenda minggu":"Weekly agenda"}</CardTitle>
                    <p className="text-sm text-muted-foreground">{shortDate(weekStart, lang)} – {shortDate(addDaysPublic(weekStart,6), lang)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Sebelumnya":"Previous"} onClick={()=>setWeekStart(addDaysPublic(weekStart,-7))}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button variant="outline" size="sm" className="h-8 px-2 text-xs" onClick={()=>{setWeekStart(mondayOf(today)); setSelectedDate(today);}}>{lang==="id"?"Minggu ini":"This week"}</Button>
                    <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Berikutnya":"Next"} onClick={()=>setWeekStart(addDaysPublic(weekStart,7))}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {weekDates.map((date) => {
                  const day = byDate[date] || { date, isRest: new Date(date+"T00:00:00").getDay()===0, tasks: [], totalMinutes: 0 } as PlannedDay;
                  const selected = date === selectedDate;
                  return (
                    <button key={date} onClick={()=>setSelectedDate(date)} className={`w-full rounded-xl border p-3 text-left transition-colors ${selected?"border-indigo-300 bg-indigo-50/40 dark:border-indigo-800 dark:bg-indigo-950/20":"hover:bg-muted/30"} ${day.isRest?"bg-muted/10":""}`}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 text-center">
                            <div className="text-xs text-muted-foreground">{weekdays[(new Date(date+"T00:00:00").getDay()+6)%7]}</div>
                            <div className={`text-sm font-semibold ${date===today?"text-indigo-600 dark:text-indigo-400":""}`}>{date.slice(8,10)}</div>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              {day.isRest ? <span className="text-sm text-muted-foreground">{lang==="id"?"Istirahat":"Rest day"}</span> : <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${skillColor(day.primarySkill).bg}`}>{day.primarySkill || (lang==="id"?"Belajar":"Study")}</span>}
                              {!day.isRest && <span className="text-xs text-muted-foreground">{day.totalMinutes} min</span>}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">{day.tasks.length ? `${day.tasks.filter(t=>t.completed).length}/${day.tasks.length} ${lang==="id"?"tugas":"tasks"}` : (day.isRest ? (lang==="id"?"Tidak ada tugas":"No tasks") : (lang==="id"?"Tidak ada tugas terjadwal":"No scheduled tasks"))}</p>
                          </div>
                        </div>
                        {day.tasks.length > 0 && (day.tasks.every(t=>t.completed) ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <span className="text-xs text-muted-foreground">{Math.round((day.tasks.filter(t=>t.completed).length/day.tasks.length)*100)}%</span>)}
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>
          <Card className="rounded-3xl border bg-card shadow-none">
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Checklist harian":"Daily checklist"}</CardTitle>
                  <p className="text-sm text-muted-foreground">{formatDateLabel(selectedDate, lang)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Sebelumnya":"Previous"} onClick={()=>setSelectedDate(addDaysPublic(selectedDate,-1))}><ChevronLeft className="h-4 w-4" /></Button>
                  <Button variant="outline" size="sm" className="h-8" onClick={()=>setSelectedDate(today)}>{lang==="id"?"Hari ini":"Today"}</Button>
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Berikutnya":"Next"} onClick={()=>setSelectedDate(addDaysPublic(selectedDate,1))}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="outline" className={selectedPlan.isRest?"":"border-indigo-200 text-indigo-700 dark:border-indigo-900 dark:text-indigo-300"}>{selectedPlan.isRest ? (lang==="id"?"Minggu istirahat":"Sunday rest day") : (selectedPlan.primarySkill || (lang==="id"?"Hari belajar":"Study day"))}</Badge>
                <Badge variant="outline"><Clock className="mr-1 h-3 w-3" />{selectedPlan.totalMinutes} min</Badge>
                <Badge variant="outline"><CheckCircle2 className="mr-1 h-3 w-3" />{selectedPlan.tasks.filter(t=>t.completed).length}/{selectedPlan.tasks.length} {lang==="id"?"selesai":"done"}</Badge>
              </div>

              {selectedPlan.isRest ? (
                <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">{lang==="id"?"Hari istirahat":"Rest day"}</p>
                  <p className="mt-1">{lang==="id"?"Tidak ada tugas wajib. Kalau mau, lakukan review ringan atau tambah kosakata.":"No required tasks. If you want, do light review or add vocabulary."}</p>
                </div>
              ) : selectedPlan.tasks.length === 0 ? (
                <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">{lang==="id"?"Belum ada tugas di tanggal ini.":"No tasks scheduled for this date."}</div>
              ) : (
                <div className="space-y-3">
                  {selectedPlan.tasks.map((task) => (
                    <div key={task.id} className={`rounded-xl border p-4 transition-colors ${task.completed?"bg-muted/20":"hover:bg-muted/20"}`}>
                      <div className="flex items-start gap-3">
                        <Checkbox checked={task.completed} onCheckedChange={()=>onToggleTask(task.id)} className="mt-1" aria-label={task.title} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${skillColor(task.skill).bg}`}>{task.skill}</span>
                            <span className="text-xs text-muted-foreground">{task.kind === "watch" ? (lang==="id"?"Tonton":"Watch") : task.kind === "practice" ? (lang==="id"?"Latihan":"Practice") : task.kind === "review" ? (lang==="id"?"Review":"Review") : (lang==="id"?"Kosakata":"Vocab")}</span>
                            <span className="text-xs text-muted-foreground"><Clock className="mr-1 inline h-3 w-3" />{task.minutes} min</span>
                            {statusBadge(task)}
                          </div>
                          <p className={`mt-2 text-sm font-medium ${task.completed?"text-muted-foreground line-through":"text-foreground"}`}>{task.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{task.sectionTitle} · {lang==="id"?"Lecture":"Lecture"} {task.lectureNumber}</p>
                        </div>
                        <Dialog open={rescheduleId===task.id} onOpenChange={(o)=>{ if(!o) setRescheduleId(null); else { setRescheduleId(task.id); setRescheduleDate(task.date); } }}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground"><RotateCcw className="mr-1 h-3.5 w-3.5" />{lang==="id"?"Jadwal ulang":"Reschedule"}</Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-sm">
                            <DialogHeader><DialogTitle>{lang==="id"?"Jadwalkan ulang tugas":"Reschedule task"}</DialogTitle></DialogHeader>
                            <div className="grid gap-3 py-2">
                              <p className="text-sm text-muted-foreground">{task.title}</p>
                              <div className="grid gap-2"><Label>{lang==="id"?"Tanggal baru":"New date"}</Label><Input type="date" value={rescheduleDate} onChange={(e)=>setRescheduleDate(e.target.value)} /></div>
                              <Button onClick={onReschedule}>{lang==="id"?"Simpan":"Save"}</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-sm font-medium">{lang==="id"?"Catatan belajar hari ini":"Today's study notes"}</p>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc pl-5">
                  <li>{lang==="id"?"Tandai tugas selesai saat benar-benar selesai.":"Mark tasks done only when they are actually done."}</li>
                  <li>{lang==="id"?"Kalau ada jawaban salah, tulis penyebabnya (bukan cuma jawabannya).":"When you miss an answer, note why (not just the answer)."}</li>
                  <li>{lang==="id"?"Catat kosakata baru di Bank Kata / catatanmu.":"Record new vocabulary in your Word Bank / notes."}</li>
                </ul>
              </div>
            </CardContent>
          </Card>
      </div>
    );
  }

  if (view === "progress") {
    return (
      <div className="flex flex-col gap-6">
        {sectionHeader(lang==="id"?"Progres kursus":"Course progress", lang==="id"?"Tugas, lecture, jam belajar, skor, dan kurikulum lengkap.":"Tasks, lectures, study hours, scores and the full curriculum.")}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="rounded-3xl border bg-card shadow-none"><CardContent className="p-6"><p className="text-sm font-medium text-muted-foreground">{lang==="id"?"Tugas selesai":"Tasks completed"}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{completedTasks.length}<span className="text-sm font-normal text-muted-foreground">/{allTasks.length}</span></p></CardContent></Card>
            <Card className="rounded-3xl border bg-card shadow-none"><CardContent className="p-6"><p className="text-sm font-medium text-muted-foreground">{lang==="id"?"Lecture selesai":"Lectures completed"}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{completedLecturesCount}<span className="text-sm font-normal text-muted-foreground">/{totalLectures}</span></p></CardContent></Card>
            <Card className="rounded-3xl border bg-card shadow-none"><CardContent className="p-6"><p className="text-sm font-medium text-muted-foreground">{lang==="id"?"Jam belajar":"Study hours"}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{Math.round(doneMinutes/60*10)/10}<span className="text-sm font-normal text-muted-foreground">h</span></p></CardContent></Card>
            <Card className="rounded-3xl border bg-card shadow-none"><CardContent className="p-6"><p className="text-sm font-medium text-muted-foreground">{lang==="id"?"Streak belajar":"Study streak"}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{streak}<span className="text-sm font-normal text-muted-foreground"> {lang==="id"?"hari":"days"}</span></p></CardContent></Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-3xl border bg-card shadow-none">
              <CardHeader className="pb-3"><CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Progres per skill":"Progress by skill"}</CardTitle><p className="text-sm text-muted-foreground">{lang==="id"?"Lihat mana yang sudah kuat dan mana yang perlu waktu lagi.":"See what's on track and what needs more time."}</p></CardHeader>
              <CardContent className="space-y-4">
                {skillStats.map((s) => (
                  <div key={s.skill} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${skillColor(s.skill).dot}`} />{s.skill}</span>
                      <span className="text-muted-foreground">{s.done}/{s.total} · {s.pct}%</span>
                    </div>
                    <Progress value={s.pct} className="h-1.5" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border bg-card shadow-none">
              <CardHeader className="pb-3"><CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Skor latihan / mock":"Practice / mock scores"}</CardTitle><p className="text-sm text-muted-foreground">{lang==="id"?"Catat skor untuk melihat area lemah.":"Log scores to spot weak areas."}</p></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <Select value={scoreSkill} onValueChange={(v)=>setScoreSkill(v as CampbellSkill | "Overall")}>
                    <SelectTrigger aria-label={lang==="id"?"Skill":"Skill"}><SelectValue /></SelectTrigger>
                    <SelectContent>{(["Overall",...SKILLS] as const).map((s)=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input placeholder={lang==="id"?"Label (mis. Mock Test 1)":"Label (e.g. Mock Test 1)"} value={scoreLabel} onChange={(e)=>setScoreLabel(e.target.value)} />
                  <div className="flex gap-2">
                    <Input className="w-24" placeholder={lang==="id"?"Skor":"Score"} value={scoreValue} onChange={(e)=>setScoreValue(e.target.value)} />
                    <Button onClick={onAddScore}>{lang==="id"?"Simpan":"Save"}</Button>
                  </div>
                </div>
                <div className="space-y-2">
                  {state.scores.length === 0 ? <p className="text-sm text-muted-foreground">{lang==="id"?"Belum ada skor. Tambahkan setelah latihan/mock test.":"No scores yet. Add one after a practice/mock test."}</p> : state.scores.slice(0,8).map((sc, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                      <div>
                        <p className="font-medium">{sc.label}</p>
                        <p className="text-xs text-muted-foreground">{sc.skill} · {new Date(sc.at).toLocaleDateString(lang==="id"?"id-ID":"en-GB")}</p>
                      </div>
                      <span className="font-semibold tabular-nums">{sc.score}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-3xl border bg-card shadow-none">
            <CardHeader className="pb-3"><CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Area yang perlu diperkuat":"Areas to strengthen"}</CardTitle><p className="text-sm text-muted-foreground">{lang==="id"?"Berdasarkan progres rencana.":"Based on your plan progress."}</p></CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {skillStats.map((s) => {
                  const weak = s.pct < 25;
                  return (
                    <div key={s.skill} className={`rounded-xl border p-4 ${weak?"border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/10":"bg-muted/20"}`}>
                      <div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${skillColor(s.skill).dot}`} /><p className="text-sm font-medium">{s.skill}</p></div>
                      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{s.pct}%</p>
                      <p className="mt-1 text-xs text-muted-foreground">{weak ? (lang==="id"?"Butuh lebih banyak sesi latihan.":"Needs more practice sessions.") : (lang==="id"?"Teruskan ritmenya.":"Keep the rhythm going.")}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-dashed bg-card shadow-none">
            <CardContent className="p-5 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">{lang==="id"?"Catatan kurikulum":"Curriculum note"}</p>
              <p className="mt-1">{lang==="id"?"Rencana ini mengikuti struktur Academic-track kursus IELTS. Section General Training tidak dijadwalkan. Tandai lecture selesai hanya jika kamu benar-benar sudah menyelesaikannya. Posisi awalmu disetel ke Section 8, Lecture 72: Guided Practice #6 (Book 7 Test 4).":"This plan follows an Academic-track IELTS course structure. General Training sections are excluded. Mark lectures complete only when you actually completed them. Your starting position is set to Section 8, Lecture 72: Guided Practice #6 (Book 7 Test 4)."}</p>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border bg-card shadow-none">
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Kurikulum IELTS":"IELTS curriculum"}</CardTitle>
                  <p className="text-sm text-muted-foreground">{lang==="id"?"Urutan asli dipertahankan. Tandai lecture selesai hanya jika kamu sudah menyelesaikannya.":"Original order preserved. Mark lectures complete only when you actually completed them."}</p>
                </div>
                <div className="text-sm text-muted-foreground">{completedLecturesCount}/{totalLectures} {lang==="id"?"lecture selesai":"lectures done"} ({lecturePct}%)</div>
              </div>
              <Progress value={lecturePct} className="mt-3 h-1.5" />
            </CardHeader>
            <CardContent className="space-y-4">
              {CAMPBELL_SECTIONS.filter((s)=> s.academic && (state.settings.includeComputerBased || !s.computerBased)).map((section) => {
                const lectures = curriculum.filter((l)=>l.sectionId===section.id);
                const done = lectures.filter((l)=>state.completedLectures[l.id]).length;
                const pct = lectures.length ? Math.round((done/lectures.length)*100) : 0;
                const isCurrent = lectures.some((l)=>l.id===state.settings.currentLectureId);
                return (
                  <details key={section.id} className="rounded-xl border bg-background/40" open={isCurrent || (done>0 && done<lectures.length)}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${section.skill === "General" ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" : skillColor(section.skill as CampbellSkill).bg}`}>{section.skill}</span>
                          {section.computerBased && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">CBT</span>}
                          {isCurrent && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">{lang==="id"?"Posisi sekarang":"Current"}</span>}
                        </div>
                        <p className="mt-1 text-sm font-medium">{section.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{done}/{lectures.length} {lang==="id"?"selesai":"done"}</p>
                      </div>
                      <div className="w-24 shrink-0"><Progress value={pct} className="h-1.5" /></div>
                    </summary>
                    <div className="space-y-2 border-t px-4 py-3">
                      {lectures.map((lec) => {
                        const checked = !!state.completedLectures[lec.id];
                        const isAnchor = lec.id === state.settings.currentLectureId;
                        return (
                          <label key={lec.id} className={`flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/30 ${isAnchor?"bg-indigo-50/40 dark:bg-indigo-950/10":""}`}>
                            <Checkbox checked={checked} onCheckedChange={(v)=>onToggleLecture(lec.id, !!v)} className="mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-medium text-muted-foreground">L{lec.lecture}</span>
                                <span className={`rounded-full px-2 py-0.5 text-xs ${lec.kind==="quiz"?"bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300": lec.kind==="assignment"?"bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300": lec.kind==="practice"?"bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300": lec.kind==="review"?"bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300":"bg-muted text-muted-foreground"}`}>{lec.kind}</span>
                                <span className="text-xs text-muted-foreground">{lec.minutes} min</span>
                                {isAnchor && <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{lang==="id"?"(mulai dari sini)":"(start here)"}</span>}
                              </div>
                              <p className={`text-sm ${checked?"text-muted-foreground line-through":"text-foreground"}`}>{lec.title}</p>
                              {lec.note && <p className="mt-0.5 text-xs text-muted-foreground">{lec.note}</p>}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </details>
                );
              })}
            </CardContent>
          </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {sectionHeader(lang==="id"?"Rencana kursus":"Course plan", lang==="id"?"Tugas hari ini dari kursusmu, dan apa yang berikutnya.":"Today's tasks from your course, and what comes next.")}
      <div className="grid gap-6 sm:grid-cols-3">
            <Card className="rounded-3xl border bg-card shadow-none"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{lang==="id"?"Progres rencana":"Plan progress"}</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold tracking-tight tabular-nums">{overallPct}%</div><p className="mt-1 text-xs text-muted-foreground">{completedTasks.length}/{allTasks.length} {lang==="id"?"tugas selesai":"tasks done"}</p><Progress value={overallPct} className="mt-3 h-1.5" /></CardContent></Card>
            <Card className="rounded-3xl border bg-card shadow-none"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{lang==="id"?"Fokus skill":"Skill focus"}</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold tracking-tight">{todayPlan.primarySkill || nextTask?.skill || "Listening"}</div><p className="mt-1 text-xs text-muted-foreground">{lang==="id"?"Fokus hari ini / berikutnya":"Today's / next focus"}</p><div className="mt-3 flex flex-wrap gap-1">{SKILLS.map(sk=>{const st=skillStats.find(s=>s.skill===sk)!; return <span key={sk} className={`rounded-full px-2 py-0.5 text-xs ${skillColor(sk).bg}`}>{sk.slice(0,1)} {st.pct}%</span>;})}</div></CardContent></Card>
            <Card className="rounded-3xl border bg-card shadow-none"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{lang==="id"?"Minggu ini":"This week"}</CardTitle></CardHeader><CardContent><div className="text-3xl font-semibold tracking-tight tabular-nums">{weekPct}%</div><p className="mt-1 text-xs text-muted-foreground">{weekDone}/{weekTasks.length} {lang==="id"?"tugas minggu ini":"tasks this week"}</p><div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Flame className="h-4 w-4 text-orange-500" />{lang==="id"?"Streak":"Streak"}: <span className="font-medium text-foreground">{streak} {lang==="id"?"hari":"days"}</span></div></CardContent></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
          <Card className="rounded-3xl border bg-card shadow-none">
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Checklist harian":"Daily checklist"}</CardTitle>
                  <p className="text-sm text-muted-foreground">{formatDateLabel(selectedDate, lang)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Sebelumnya":"Previous"} onClick={()=>setSelectedDate(addDaysPublic(selectedDate,-1))}><ChevronLeft className="h-4 w-4" /></Button>
                  <Button variant="outline" size="sm" className="h-8" onClick={()=>setSelectedDate(today)}>{lang==="id"?"Hari ini":"Today"}</Button>
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label={lang==="id"?"Berikutnya":"Next"} onClick={()=>setSelectedDate(addDaysPublic(selectedDate,1))}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="outline" className={selectedPlan.isRest?"":"border-indigo-200 text-indigo-700 dark:border-indigo-900 dark:text-indigo-300"}>{selectedPlan.isRest ? (lang==="id"?"Minggu istirahat":"Sunday rest day") : (selectedPlan.primarySkill || (lang==="id"?"Hari belajar":"Study day"))}</Badge>
                <Badge variant="outline"><Clock className="mr-1 h-3 w-3" />{selectedPlan.totalMinutes} min</Badge>
                <Badge variant="outline"><CheckCircle2 className="mr-1 h-3 w-3" />{selectedPlan.tasks.filter(t=>t.completed).length}/{selectedPlan.tasks.length} {lang==="id"?"selesai":"done"}</Badge>
              </div>

              {selectedPlan.isRest ? (
                <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">{lang==="id"?"Hari istirahat":"Rest day"}</p>
                  <p className="mt-1">{lang==="id"?"Tidak ada tugas wajib. Kalau mau, lakukan review ringan atau tambah kosakata.":"No required tasks. If you want, do light review or add vocabulary."}</p>
                </div>
              ) : selectedPlan.tasks.length === 0 ? (
                <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">{lang==="id"?"Belum ada tugas di tanggal ini.":"No tasks scheduled for this date."}</div>
              ) : (
                <div className="space-y-3">
                  {selectedPlan.tasks.map((task) => (
                    <div key={task.id} className={`rounded-xl border p-4 transition-colors ${task.completed?"bg-muted/20":"hover:bg-muted/20"}`}>
                      <div className="flex items-start gap-3">
                        <Checkbox checked={task.completed} onCheckedChange={()=>onToggleTask(task.id)} className="mt-1" aria-label={task.title} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${skillColor(task.skill).bg}`}>{task.skill}</span>
                            <span className="text-xs text-muted-foreground">{task.kind === "watch" ? (lang==="id"?"Tonton":"Watch") : task.kind === "practice" ? (lang==="id"?"Latihan":"Practice") : task.kind === "review" ? (lang==="id"?"Review":"Review") : (lang==="id"?"Kosakata":"Vocab")}</span>
                            <span className="text-xs text-muted-foreground"><Clock className="mr-1 inline h-3 w-3" />{task.minutes} min</span>
                            {statusBadge(task)}
                          </div>
                          <p className={`mt-2 text-sm font-medium ${task.completed?"text-muted-foreground line-through":"text-foreground"}`}>{task.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{task.sectionTitle} · {lang==="id"?"Lecture":"Lecture"} {task.lectureNumber}</p>
                        </div>
                        <Dialog open={rescheduleId===task.id} onOpenChange={(o)=>{ if(!o) setRescheduleId(null); else { setRescheduleId(task.id); setRescheduleDate(task.date); } }}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground"><RotateCcw className="mr-1 h-3.5 w-3.5" />{lang==="id"?"Jadwal ulang":"Reschedule"}</Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-sm">
                            <DialogHeader><DialogTitle>{lang==="id"?"Jadwalkan ulang tugas":"Reschedule task"}</DialogTitle></DialogHeader>
                            <div className="grid gap-3 py-2">
                              <p className="text-sm text-muted-foreground">{task.title}</p>
                              <div className="grid gap-2"><Label>{lang==="id"?"Tanggal baru":"New date"}</Label><Input type="date" value={rescheduleDate} onChange={(e)=>setRescheduleDate(e.target.value)} /></div>
                              <Button onClick={onReschedule}>{lang==="id"?"Simpan":"Save"}</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-sm font-medium">{lang==="id"?"Catatan belajar hari ini":"Today's study notes"}</p>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc pl-5">
                  <li>{lang==="id"?"Tandai tugas selesai saat benar-benar selesai.":"Mark tasks done only when they are actually done."}</li>
                  <li>{lang==="id"?"Kalau ada jawaban salah, tulis penyebabnya (bukan cuma jawabannya).":"When you miss an answer, note why (not just the answer)."}</li>
                  <li>{lang==="id"?"Catat kosakata baru di Bank Kata / catatanmu.":"Record new vocabulary in your Word Bank / notes."}</li>
                </ul>
              </div>
            </CardContent>
          </Card>
            <Card className="rounded-3xl border bg-card shadow-none">
              <CardHeader className="pb-3"><CardTitle className="text-xl font-semibold tracking-tight">{lang==="id"?"Berikutnya":"Up next"}</CardTitle><p className="text-sm text-muted-foreground">{lang==="id"?"Lanjutkan dari titik terakhirmu.":"Continue from where you left off."}</p></CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">{lang==="id"?"Posisi kursus":"Course position"}</p>
                  <p className="mt-1 text-sm font-medium">{currentLecture ? `Lecture ${currentLecture.lecture}: ${currentLecture.title}` : (lang==="id"?"Semua lecture selesai":"All lectures completed")}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{currentLecture?.sectionTitle}</p>
                </div>
                {nextTask ? (
                  <div className="rounded-xl border p-4">
                    <p className="text-xs text-muted-foreground">{lang==="id"?"Tugas berikutnya":"Next task"}</p>
                    <div className="mt-2 flex items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${skillColor(nextTask.skill).bg}`}>{nextTask.skill}</span><span className="text-xs text-muted-foreground">{shortDate(nextTask.date, lang)}</span></div>
                    <p className="mt-2 text-sm font-medium">{nextTask.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{nextTask.minutes} min · {lang==="id"?"Perkiraan":"Estimated"}</p>
                  </div>
                ) : <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">{lang==="id"?"Tidak ada tugas tersisa.":"No remaining tasks."}</div>}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">{lang==="id"?"Progres per skill":"Progress by skill"}</p>
                  {skillStats.map((s)=> (
                    <div key={s.skill} className="space-y-1">
                      <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${skillColor(s.skill).dot}`} />{s.skill}</span><span className="text-muted-foreground">{s.done}/{s.total}</span></div>
                      <Progress value={s.pct} className="h-1.5" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
      </div>
    </div>
  );
}
