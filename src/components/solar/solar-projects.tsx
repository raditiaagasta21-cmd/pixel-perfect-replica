import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Notice, SectionHeading } from "@/components/solar/primitives";
import { QuizCard } from "@/components/solar/quiz-card";
import { SystemFlow } from "@/components/solar/illustration";
import { solarProjects, type SolarProject } from "@/lib/solar-content";
import type { SolarLocalState } from "@/lib/solar-storage";

interface SolarProjectsProps {
  state: SolarLocalState;
  focusId: string | null;
  onToggleBookmark: (id: string) => void;
  onAnswer: (id: string, selected: number, correct: boolean) => void;
}

function ProjectCard({ project, state, open, onOpen, onBookmark, onAnswer }: {
  project: SolarProject;
  state: SolarLocalState;
  open: boolean;
  onOpen: () => void;
  onBookmark: () => void;
  onAnswer: (id: string, selected: number, correct: boolean) => void;
}) {
  const quizId = `project:${project.id}`;
  return (
    <article className="border border-border bg-card">
      <div className="flex items-start gap-2 p-3 sm:p-4">
        <Button type="button" variant="ghost" className="h-auto min-h-14 flex-1 justify-start whitespace-normal px-1 text-left" aria-expanded={open} onClick={onOpen}>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
              {project.title}<span className="border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{project.level}</span>
            </span>
            <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">{project.description}</span>
          </span>
          {open ? <ChevronUp className="size-4 shrink-0" aria-hidden="true" /> : <ChevronDown className="size-4 shrink-0" aria-hidden="true" />}
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label={`${state.bookmarks.includes(quizId) ? "Remove" : "Add"} ${project.title} ${state.bookmarks.includes(quizId) ? "from" : "to"} bookmarks`} aria-pressed={state.bookmarks.includes(quizId)} onClick={onBookmark}>
          {state.bookmarks.includes(quizId) ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
        </Button>
      </div>
      {open ? (
        <div className="space-y-5 border-t border-border p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">Project diagram</h3>
              <div className="mt-2"><SystemFlow steps={project.diagram.split(" → ")} /></div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">Estimated budget</h3>
              <p className="mt-2 text-sm leading-6 text-foreground">{project.budget}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">Components & specifications</h3>
              <ul className="mt-2 space-y-1 text-sm leading-6 text-foreground">{project.components.map((component) => <li key={component}>• {component}</li>)}</ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">Learning steps</h3>
              <ol className="mt-2 space-y-2 text-sm leading-6 text-foreground">{project.steps.map((step, index) => <li key={step}><span className="mr-2 font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol>
            </div>
          </div>
          <Notice kind="warning" title="Safety checklist">
            <ul className="space-y-1">{project.safety.map((item) => <li key={item}>• {item}</li>)}</ul>
          </Notice>
          <div>
            <h3 className="text-xs font-semibold uppercase text-muted-foreground">Expected result</h3>
            <p className="mt-2 text-sm leading-6 text-foreground">{project.result}</p>
          </div>
          <QuizCard quizId={quizId} quiz={project.quiz} record={state.quizRecords[quizId]} onAnswer={onAnswer} />
        </div>
      ) : null}
    </article>
  );
}

export function SolarProjects({ state, focusId, onToggleBookmark, onAnswer }: SolarProjectsProps) {
  const [openProject, setOpenProject] = useState<string | null>(null);
  useEffect(() => {
    if (focusId?.startsWith("project:")) setOpenProject(focusId.slice("project:".length));
  }, [focusId]);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Guided projects"
        title="Learn by planning a real system."
        description="Four project walkthroughs focus on architecture, equipment limits, and safe decisions—not generic wiring instructions."
      />
      <Notice kind="warning" title="Keep hands-on work supervised">
        Any high-voltage PV, battery-protection, grounding, fixed AC, roof, or grid-connected work needs a qualified professional. Project budgets are illustrative and vary by region.
      </Notice>
      <div className="space-y-3">
        {solarProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            state={state}
            open={openProject === project.id}
            onOpen={() => setOpenProject(openProject === project.id ? null : project.id)}
            onBookmark={() => onToggleBookmark(`project:${project.id}`)}
            onAnswer={onAnswer}
          />
        ))}
      </div>
      <div className="flex items-start gap-3 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        <CircleAlert className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
        Project ratings and price ranges are learning examples; verify the exact equipment datasheets and local requirements before any purchase or installation.
      </div>
    </div>
  );
}