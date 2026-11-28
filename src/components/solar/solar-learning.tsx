import { useEffect, useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Check, ChevronDown, ChevronUp, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Notice, SectionHeading } from "@/components/solar/primitives";
import { QuizCard } from "@/components/solar/quiz-card";
import { SolarIllustration, SystemFlow } from "@/components/solar/illustration";
import {
  safetyGuides,
  solarComponents,
  solarLessons,
  solarProjects,
  solarSystems,
  type KnowledgeQuiz,
} from "@/lib/solar-content";
import type { QuizRecord, SolarLocalState } from "@/lib/solar-storage";

type LearningView = "lessons" | "components" | "systems" | "safety" | "progress";

interface SolarLearningProps {
  state: SolarLocalState;
  focusId: string | null;
  onToggleBookmark: (id: string) => void;
  onCompleteLesson: (id: string) => void;
  onAnswer: (id: string, selected: number, correct: boolean) => void;
}

const learningViews: { id: LearningView; label: string }[] = [
  { id: "lessons", label: "Lessons" },
  { id: "components", label: "Components" },
  { id: "systems", label: "Systems" },
  { id: "safety", label: "Safety" },
  { id: "progress", label: "Progress" },
];

function ItemBookmark({ saved, label, onClick }: { saved: boolean; label: string; onClick: () => void }) {
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`${saved ? "Remove" : "Add"} ${label} ${saved ? "from" : "to"} bookmarks`}
      aria-pressed={saved}
      onClick={onClick}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

function MiniHeading({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase text-muted-foreground">{label}</h3>
      <div className="mt-1 text-sm leading-6 text-foreground">{children}</div>
    </div>
  );
}

export function SolarLearning({ state, focusId, onToggleBookmark, onCompleteLesson, onAnswer }: SolarLearningProps) {
  const [view, setView] = useState<LearningView>("lessons");
  const [openLesson, setOpenLesson] = useState<string | null>(null);
  const [openComponent, setOpenComponent] = useState<string | null>(null);
  const [openSystem, setOpenSystem] = useState<string | null>("off-grid");

  useEffect(() => {
    if (!focusId) return;
    const [kind, id] = focusId.split(":");
    if (kind === "lesson" && id) {
      setView("lessons");
      setOpenLesson(id);
    } else if (kind === "component" && id) {
      setView("components");
      setOpenComponent(id);
    } else if (kind === "system" && id) {
      setView("systems");
      setOpenSystem(id);
    } else if (kind === "safety" && id) {
      setView("safety");
    }
  }, [focusId]);

  const quizReferences = useMemo(() => [
    ...solarLessons.map((lesson) => ({ id: `lesson:${lesson.id}`, title: lesson.title, quiz: lesson.quiz })),
    ...solarProjects.map((project) => ({ id: `project:${project.id}`, title: project.title, quiz: project.quiz })),
  ], []);
  const quizById = useMemo(() => new Map(quizReferences.map((reference) => [reference.id, reference])), [quizReferences]);
  const completed = state.completedLessons.length;
  const lessonProgress = (completed / solarLessons.length) * 100;
  const assessmentRecords = solarLessons.map((lesson) => state.quizRecords[`assessment:${lesson.id}`]);
  const assessmentAnswered = assessmentRecords.filter((record): record is QuizRecord => record !== undefined).length;
  const assessmentCorrect = assessmentRecords.filter((record) => record?.correct).length;
  const assessmentPassed = assessmentAnswered === solarLessons.length && assessmentCorrect >= 8;

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Solar learning center"
        title="Learn the system, one idea at a time."
        description="Ten beginner lessons, a practical equipment guide, system architectures, and safety essentials."
      />

      <div className="flex gap-2 overflow-x-auto border-b border-border pb-2" role="tablist" aria-label="Learning topics">
        {learningViews.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={view === item.id ? "default" : "ghost"}
            size="sm"
            role="tab"
            aria-selected={view === item.id}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {view === "lessons" ? (
        <div className="space-y-3">
          <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-sm font-semibold text-foreground">Your lesson path</p>
              <p className="text-xs text-muted-foreground">{completed} of {solarLessons.length} lessons completed</p>
            </div>
            <Progress value={lessonProgress} className="h-2 w-full sm:w-44" aria-label="Lesson completion" />
          </div>
          {solarLessons.map((lesson, index) => {
            const isOpen = openLesson === lesson.id;
            const isComplete = state.completedLessons.includes(lesson.id);
            const bookmarkId = `lesson:${lesson.id}`;
            return (
              <article key={lesson.id} className="border border-border bg-card">
                <div className="flex items-start gap-2 p-3 sm:p-4">
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-auto min-h-12 flex-1 justify-start whitespace-normal px-1 text-left"
                    aria-expanded={isOpen}
                    onClick={() => setOpenLesson(isOpen ? null : lesson.id)}
                  >
                    <span className="mr-2 inline-flex size-8 shrink-0 items-center justify-center border border-border font-mono text-xs text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">{lesson.title}</span>
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{lesson.level} · {lesson.summary}</span>
                    </span>
                    {isComplete ? <Check className="size-4 shrink-0 text-primary" aria-label="Completed" /> : null}
                    {isOpen ? <ChevronUp className="size-4 shrink-0" aria-hidden="true" /> : <ChevronDown className="size-4 shrink-0" aria-hidden="true" />}
                  </Button>
                  <ItemBookmark saved={state.bookmarks.includes(bookmarkId)} label={lesson.title} onClick={() => onToggleBookmark(bookmarkId)} />
                </div>
                {isOpen ? (
                  <div className="space-y-5 border-t border-border p-4 sm:p-5">
                    <p className="text-sm leading-7 text-muted-foreground">{lesson.explanation}</p>
                    <SolarIllustration kind={lesson.visual} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <MiniHeading label="Technical definition">{lesson.definition}</MiniHeading>
                      <MiniHeading label="Real-world example">{lesson.example}</MiniHeading>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase text-muted-foreground">Key takeaways</h3>
                      <ul className="mt-2 grid gap-2">
                        {lesson.takeaways.map((takeaway) => (
                          <li key={takeaway} className="flex gap-2 text-sm leading-6 text-foreground">
                            <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />{takeaway}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <QuizCard
                      quizId={bookmarkId}
                      quiz={lesson.quiz}
                      record={state.quizRecords[bookmarkId]}
                      onAnswer={onAnswer}
                    />
                    <Button type="button" variant={isComplete ? "outline" : "default"} onClick={() => onCompleteLesson(lesson.id)}>
                      <Check aria-hidden="true" />{isComplete ? "Mark as not finished" : "Mark lesson complete"}
                    </Button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {view === "components" ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Compare purpose, operation, specifications, selection, compatibility, and common mistakes.</p>
          {solarComponents.map((component) => {
            const isOpen = openComponent === component.id;
            const bookmarkId = `component:${component.id}`;
            return (
              <article key={component.id} className="border border-border bg-card">
                <div className="flex items-start gap-2 p-3 sm:p-4">
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-auto min-h-11 flex-1 justify-start whitespace-normal px-1 text-left"
                    aria-expanded={isOpen}
                    onClick={() => setOpenComponent(isOpen ? null : component.id)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">{component.title}</span>
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{component.group} · {component.purpose}</span>
                    </span>
                    {isOpen ? <ChevronUp className="size-4 shrink-0" aria-hidden="true" /> : <ChevronDown className="size-4 shrink-0" aria-hidden="true" />}
                  </Button>
                  <ItemBookmark saved={state.bookmarks.includes(bookmarkId)} label={component.title} onClick={() => onToggleBookmark(bookmarkId)} />
                </div>
                {isOpen ? (
                  <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2 sm:p-5">
                    <MiniHeading label="How it works">{component.works}</MiniHeading>
                    <MiniHeading label="Choosing equipment">{component.selection}</MiniHeading>
                    <MiniHeading label="Compatibility">{component.compatibility}</MiniHeading>
                    <div>
                      <h3 className="text-xs font-semibold uppercase text-muted-foreground">Types</h3>
                      <ul className="mt-1 space-y-1 text-sm leading-6 text-foreground">{component.types.map((type) => <li key={type}>• {type}</li>)}</ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase text-muted-foreground">Important specifications</h3>
                      <ul className="mt-1 space-y-1 text-sm leading-6 text-foreground">{component.specifications.map((specification) => <li key={specification}>• {specification}</li>)}</ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase text-muted-foreground">Common mistakes</h3>
                      <ul className="mt-1 space-y-1 text-sm leading-6 text-foreground">{component.mistakes.map((mistake) => <li key={mistake}>• {mistake}</li>)}</ul>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {view === "systems" ? (
        <div className="space-y-3">
          <Notice title="Start with off-grid basics">Learn the energy path first; grid connection and fixed wiring require qualified professionals and local approval.</Notice>
          {solarSystems.map((system) => {
            const isOpen = openSystem === system.id;
            const bookmarkId = `system:${system.id}`;
            const diagramSteps = system.id === "off-grid"
              ? ["PV array", "Charge controller", "Battery + protection", "Inverter / loads"]
              : system.id === "grid-tied"
                ? ["PV array", "Grid inverter", "Approved protection", "Utility grid"]
                : ["PV array", "Hybrid inverter", "Battery", "Grid + selected loads"];
            return (
              <article key={system.id} className="border border-border bg-card">
                <div className="flex items-start gap-2 p-3 sm:p-4">
                  <Button type="button" variant="ghost" className="h-auto min-h-12 flex-1 justify-start whitespace-normal px-1 text-left" aria-expanded={isOpen} onClick={() => setOpenSystem(isOpen ? null : system.id)}>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">{system.title}</span>
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{system.summary}</span>
                    </span>
                    {isOpen ? <ChevronUp className="size-4 shrink-0" aria-hidden="true" /> : <ChevronDown className="size-4 shrink-0" aria-hidden="true" />}
                  </Button>
                  <ItemBookmark saved={state.bookmarks.includes(bookmarkId)} label={system.title} onClick={() => onToggleBookmark(bookmarkId)} />
                </div>
                {isOpen ? (
                  <div className="space-y-5 border-t border-border p-4 sm:p-5">
                    <SolarIllustration kind={system.diagram} />
                    <SystemFlow steps={diagramSteps} />
                    <div className="grid gap-4 sm:grid-cols-3">
                      <MiniHeading label="Main components"><ul className="space-y-1">{system.components.map((item) => <li key={item}>• {item}</li>)}</ul></MiniHeading>
                      <MiniHeading label="Advantages"><ul className="space-y-1">{system.advantages.map((item) => <li key={item}>• {item}</li>)}</ul></MiniHeading>
                      <MiniHeading label="Limits & typical uses"><ul className="space-y-1">{system.limitations.map((item) => <li key={item}>• {item}</li>)}{system.applications.map((item) => <li key={item}>• {item}</li>)}</ul></MiniHeading>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      {view === "safety" ? (
        <div className="space-y-4">
          <Notice kind="warning" title="Safety comes first">
            High-voltage DC, AC wiring, battery protection, grounding, lightning protection, roof work, and grid connections require qualified professionals. This app teaches planning; it is not wiring guidance.
          </Notice>
          <div className="grid gap-3 sm:grid-cols-2">
            {safetyGuides.map((guide) => {
              const bookmarkId = `safety:${guide.title}`;
              return (
                <article key={guide.title} className="border border-border bg-card p-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-foreground">{guide.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.detail}</p>
                    </div>
                    <ItemBookmark saved={state.bookmarks.includes(bookmarkId)} label={guide.title} onClick={() => onToggleBookmark(bookmarkId)} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {view === "progress" ? (
        <div className="space-y-6">
          <section className="border border-border bg-card p-4 sm:p-5">
            <h2 className="text-lg font-semibold text-foreground">Learning milestones</h2>
            <p className="mt-1 text-sm text-muted-foreground">A quiet record of what you have learned so far.</p>
            <Progress value={lessonProgress} className="mt-4 h-2" aria-label="Overall lesson progress" />
            <p className="mt-2 text-xs text-muted-foreground">{completed} / {solarLessons.length} lessons complete · {Object.values(state.quizRecords).filter((record) => record.correct).length} correct answers</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {[1, 5, solarLessons.length].map((milestone) => (
                <div key={milestone} className="flex items-center gap-2 border border-border p-3 text-sm">
                  <Check className={`size-4 shrink-0 ${completed >= milestone ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
                  <span>{milestone === solarLessons.length ? "All lessons" : `${milestone} lesson${milestone === 1 ? "" : "s"}`}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 border border-border p-3 text-sm">
                <Check className={`size-4 shrink-0 ${assessmentPassed ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
                <span>Knowledge assessment passed</span>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Review missed questions</h2>
              <p className="mt-1 text-sm text-muted-foreground">Answer again to reinforce the ideas that need another look.</p>
            </div>
            {state.incorrectQuizIds.length === 0 ? (
              <p className="border border-border bg-card p-4 text-sm text-muted-foreground">No missed questions to review. Try a lesson quiz or the final assessment.</p>
            ) : state.incorrectQuizIds.map((id) => {
              const reference = quizById.get(id) ?? (() => {
                if (!id.startsWith("assessment:")) return undefined;
                const lessonId = id.slice("assessment:".length);
                const lesson = solarLessons.find((item) => item.id === lessonId);
                return lesson ? { id, title: `Assessment · ${lesson.title}`, quiz: lesson.quiz } : undefined;
              })();
              return reference ? (
                <article key={id} className="space-y-3 border border-border bg-card p-4">
                  <p className="text-xs font-semibold uppercase text-destructive">{reference.title}</p>
                  <QuizCard quizId={id} quiz={reference.quiz} record={state.quizRecords[id]} onAnswer={onAnswer} />
                </article>
              ) : null;
            })}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Final solar knowledge assessment</h2>
                <p className="mt-1 text-sm text-muted-foreground">Ten questions from the core lessons. Eight correct answers earns a pass.</p>
              </div>
              <p className="text-sm font-medium tabular-nums text-primary">{assessmentAnswered} / {solarLessons.length} answered</p>
            </div>
            {assessmentPassed ? <Notice kind="success" title="Assessment passed">You answered {assessmentCorrect} of {solarLessons.length} questions correctly.</Notice> : null}
            {solarLessons.map((lesson, index) => {
              const id = `assessment:${lesson.id}`;
              return (
                <QuizCard
                  key={id}
                  quizId={id}
                  quiz={lesson.quiz}
                  record={state.quizRecords[id]}
                  onAnswer={onAnswer}
                />
              );
            })}
          </section>
        </div>
      ) : null}
    </div>
  );
}