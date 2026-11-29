import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Bookmark, Calculator, Check, FolderOpen, Home, Settings, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SolarBookmarks } from "@/components/solar/solar-bookmarks";
import { SolarCalculators } from "@/components/solar/solar-calculators";
import { SolarLearning } from "@/components/solar/solar-learning";
import { SolarPlanner } from "@/components/solar/solar-planner";
import { SolarProjects } from "@/components/solar/solar-projects";
import { Notice, SectionHeading } from "@/components/solar/primitives";
import { SolarIllustration } from "@/components/solar/illustration";
import { solarLessons, solarProjects } from "@/lib/solar-content";
import { registerOfflineWorker } from "@/lib/register-service-worker";
import { emptySolarLocalState, loadSolarLocalState, saveSolarLocalState, type SolarLocalState } from "@/lib/solar-storage";

type AppTab = "home" | "learn" | "calculators" | "projects" | "bookmarks";
type ProjectView = "planner" | "guided";

const navigation: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "calculators", label: "Calculators", icon: Calculator },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
];

function HomeDashboard({
  state,
  onNavigate,
  onToggleSettings,
  settingsOpen,
  onToggleTheme,
}: {
  state: SolarLocalState;
  onNavigate: (tab: AppTab, focusId?: string) => void;
  onToggleSettings: () => void;
  settingsOpen: boolean;
  onToggleTheme: () => void;
}) {
  const completed = state.completedLessons.length;
  const firstIncomplete = solarLessons.find((lesson) => !state.completedLessons.includes(lesson.id)) ?? solarLessons[0];
  const featuredProject = solarProjects[0];
  const dailyTip = solarLessons[7]?.takeaways[0] ?? "Peak sun hours describe equivalent full-sun energy, not the length of daylight.";
  const progress = (completed / solarLessons.length) * 100;

  return (
    <div className="space-y-7">
      <section className="grid gap-6 border-b border-border pb-6 sm:grid-cols-[1.05fr_0.95fr] sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase text-primary">Understand. Calculate. Build.</p>
          <h1 className="mt-2 max-w-xl text-3xl font-semibold leading-tight text-foreground">Solar Panel Basic Knowledge</h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">A practical place to learn solar basics, estimate a small system, and save your ideas on this device.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="button" onClick={() => onNavigate("learn", firstIncomplete ? `lesson:${firstIncomplete.id}` : undefined)}><BookOpen aria-hidden="true" /> Continue learning</Button>
            <Button type="button" variant="outline" onClick={() => onNavigate("calculators")}><Calculator aria-hidden="true" /> Open calculators</Button>
          </div>
        </div>
        <div className="min-w-0"><SolarIllustration kind="off-grid" /></div>
      </section>

      <section className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div><p className="text-xs font-semibold uppercase text-muted-foreground">Your learning path</p><h2 className="mt-1 text-lg font-semibold text-foreground">{completed} of {solarLessons.length} lessons complete</h2></div>
            <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate("learn")}><ArrowRight aria-hidden="true" /> View progress</Button>
          </div>
          <Progress value={progress} className="mt-3 h-2" aria-label="Lesson completion" />
          <p className="mt-2 text-xs text-muted-foreground">Progress and quiz answers stay in this browser.</p>
        </div>
        <div className="flex items-center gap-2 border-l-2 border-solar-yellow pl-3 text-sm leading-5 text-muted-foreground sm:max-w-xs"><Sun className="size-4 shrink-0 text-primary" aria-hidden="true" />{dailyTip}</div>
      </section>

      <section className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-primary">Continue learning</p>
          {firstIncomplete ? <>
            <h2 className="mt-2 text-lg font-semibold text-foreground">{firstIncomplete.title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{firstIncomplete.summary}</p>
            <Button type="button" variant="ghost" className="mt-2 px-0" onClick={() => onNavigate("learn", `lesson:${firstIncomplete.id}`)}>Open lesson <ArrowRight aria-hidden="true" /></Button>
          </> : <p className="mt-2 text-sm text-muted-foreground">All lessons complete. Visit the progress view to try the final assessment.</p>}
        </div>
        <div className="border-l border-border pl-0 sm:pl-6">
          <p className="text-xs font-semibold uppercase text-primary">Featured project</p>
          {featuredProject ? <>
            <h2 className="mt-2 text-lg font-semibold text-foreground">{featuredProject.title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{featuredProject.description}</p>
            <Button type="button" variant="ghost" className="mt-2 px-0" onClick={() => onNavigate("projects", `project:${featuredProject.id}`)}>Explore project <ArrowRight aria-hidden="true" /></Button>
          </> : null}
        </div>
      </section>

      <section className="grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
        <Button type="button" variant="outline" className="h-auto min-h-16 justify-start whitespace-normal px-4 py-3 text-left" onClick={() => onNavigate("learn", "component:solar-panel")}>
          <Sun aria-hidden="true" /><span><span className="block font-semibold">Components encyclopedia</span><span className="mt-1 block text-xs font-normal text-muted-foreground">Panels, batteries, controllers, and more</span></span>
        </Button>
        <Button type="button" variant="outline" className="h-auto min-h-16 justify-start whitespace-normal px-4 py-3 text-left" onClick={() => onNavigate("projects")}>
          <FolderOpen aria-hidden="true" /><span><span className="block font-semibold">System designer</span><span className="mt-1 block text-xs font-normal text-muted-foreground">Build and save an energy plan</span></span>
        </Button>
        <Button type="button" variant="outline" className="h-auto min-h-16 justify-start whitespace-normal px-4 py-3 text-left" onClick={() => onNavigate("bookmarks")}>
          <Bookmark aria-hidden="true" /><span><span className="block font-semibold">Your bookmarks</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{state.bookmarks.length} saved item{state.bookmarks.length === 1 ? "" : "s"}</span></span>
        </Button>
      </section>

      <section className="border-t border-border pt-5">
        <Button type="button" variant="ghost" className="px-0" aria-expanded={settingsOpen} onClick={onToggleSettings}><Settings aria-hidden="true" /> Settings</Button>
        {settingsOpen ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
            <div><h2 className="text-sm font-semibold text-foreground">Appearance</h2><p className="mt-1 text-xs text-muted-foreground">Choose a comfortable reading theme. Your choice is saved on this device.</p></div>
            <Button type="button" variant="outline" aria-pressed={state.theme === "dark"} onClick={onToggleTheme}>{state.theme === "dark" ? "Dark theme on" : "Light theme on"}</Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export function SolarApp() {
  const [tab, setTab] = useState<AppTab>("home");
  const [projectView, setProjectView] = useState<ProjectView>("planner");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [localState, setLocalState] = useState<SolarLocalState>(emptySolarLocalState);
  const [stateReady, setStateReady] = useState(false);

  useEffect(() => {
    setLocalState(loadSolarLocalState());
    setStateReady(true);
    void registerOfflineWorker().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (stateReady) saveSolarLocalState(localState);
  }, [localState, stateReady]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", localState.theme === "dark");
  }, [localState.theme]);

  const progressLabel = useMemo(() => `${localState.completedLessons.length} / ${solarLessons.length} lessons`, [localState.completedLessons.length]);

  const navigate = (nextTab: AppTab, nextFocusId?: string) => {
    setTab(nextTab);
    setFocusId(nextFocusId ?? null);
    if (nextTab === "projects" && nextFocusId?.startsWith("project:")) setProjectView("guided");
  };

  const toggleBookmark = (id: string) => {
    setLocalState((current) => ({
      ...current,
      bookmarks: current.bookmarks.includes(id) ? current.bookmarks.filter((item) => item !== id) : [...current.bookmarks, id],
    }));
  };

  const completeLesson = (id: string) => {
    setLocalState((current) => ({
      ...current,
      completedLessons: current.completedLessons.includes(id)
        ? current.completedLessons.filter((item) => item !== id)
        : [...current.completedLessons, id],
    }));
  };

  const answerQuiz = (id: string, selected: number, correct: boolean) => {
    setLocalState((current) => ({
      ...current,
      quizRecords: { ...current.quizRecords, [id]: { selected, correct, answeredAt: Date.now() } },
      incorrectQuizIds: correct
        ? current.incorrectQuizIds.filter((item) => item !== id)
        : current.incorrectQuizIds.includes(id) ? current.incorrectQuizIds : [...current.incorrectQuizIds, id],
    }));
  };

  const openBookmark = (id: string) => {
    if (id.startsWith("project:")) navigate("projects", id);
    else navigate("learn", id);
  };

  const toggleTheme = () => setLocalState((current) => ({ ...current, theme: current.theme === "dark" ? "light" : "dark" }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center border border-primary/30 bg-secondary text-primary"><Sun className="size-5" aria-hidden="true" /></span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-foreground">Solar Panel Basic Knowledge</p><p className="text-xs text-muted-foreground">Understand. Calculate. Build.</p></div>
          </div>
          <p className="hidden text-xs text-muted-foreground sm:block">{progressLabel}</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-8" id="main-content">
        {tab === "home" ? <HomeDashboard state={localState} onNavigate={navigate} onToggleSettings={() => setSettingsOpen((open) => !open)} settingsOpen={settingsOpen} onToggleTheme={toggleTheme} /> : null}
        {tab === "learn" ? <SolarLearning state={localState} focusId={focusId} onToggleBookmark={toggleBookmark} onCompleteLesson={completeLesson} onAnswer={answerQuiz} /> : null}
        {tab === "calculators" ? <SolarCalculators /> : null}
        {tab === "projects" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2 border-b border-border pb-3" role="tablist" aria-label="Project tools">
              <Button type="button" size="sm" variant={projectView === "planner" ? "default" : "outline"} role="tab" aria-selected={projectView === "planner"} onClick={() => { setProjectView("planner"); setFocusId(null); }}>System designer</Button>
              <Button type="button" size="sm" variant={projectView === "guided" ? "default" : "outline"} role="tab" aria-selected={projectView === "guided"} onClick={() => { setProjectView("guided"); setFocusId(null); }}>Guided projects</Button>
            </div>
            {projectView === "planner" ? <SolarPlanner /> : <SolarProjects state={localState} focusId={focusId} onToggleBookmark={toggleBookmark} onAnswer={answerQuiz} />}
          </div>
        ) : null}
        {tab === "bookmarks" ? <SolarBookmarks state={localState} onToggle={toggleBookmark} onOpen={openBookmark} /> : null}
        {tab === "home" ? <p className="sr-only" aria-live="polite">Solar learning dashboard opened.</p> : null}
        <div className="mt-8"><Notice title="Safe planning matters">Estimates and lessons are for learning only. High-voltage PV, battery protection, grounding, roof work, fixed wiring, and grid connections require qualified professionals.</Notice></div>
      </main>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-2 pb-2 pt-2 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-5 gap-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <Button key={item.id} type="button" variant={active ? "secondary" : "ghost"} className="h-14 min-w-0 flex-col gap-1 px-1 text-[11px]" aria-current={active ? "page" : undefined} onClick={() => navigate(item.id)}>
                <Icon className="size-4" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}