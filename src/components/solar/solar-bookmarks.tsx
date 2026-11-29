import { Bookmark, BookmarkCheck, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/solar/primitives";
import { safetyGuides, solarComponents, solarLessons, solarProjects, solarSystems } from "@/lib/solar-content";
import type { SolarLocalState } from "@/lib/solar-storage";

interface SolarBookmarksProps {
  state: SolarLocalState;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}

export function SolarBookmarks({ state, onToggle, onOpen }: SolarBookmarksProps) {
  const available = [
    ...solarLessons.map((item) => ({ id: `lesson:${item.id}`, title: item.title, category: "Lesson", summary: item.summary })),
    ...solarComponents.map((item) => ({ id: `component:${item.id}`, title: item.title, category: "Component", summary: item.purpose })),
    ...solarSystems.map((item) => ({ id: `system:${item.id}`, title: item.title, category: "System type", summary: item.summary })),
    ...safetyGuides.map((item) => ({ id: `safety:${item.title}`, title: item.title, category: "Safety", summary: item.detail })),
    ...solarProjects.map((item) => ({ id: `project:${item.id}`, title: item.title, category: "Guided project", summary: item.description })),
  ];
  const items = state.bookmarks.map((id) => available.find((item) => item.id === id)).filter((item) => item !== undefined);

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Saved learning" title="Bookmarks" description="Keep useful lessons, equipment guides, system types, and projects close at hand." />
      {items.length === 0 ? (
        <div className="border-y border-border py-8 text-center">
          <Bookmark className="mx-auto size-6 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-foreground">No bookmarks yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Save a lesson, guide, or project to find it here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3 py-4">
              <BookmarkCheck className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(item.id)}>
                <span className="text-[11px] font-semibold uppercase text-muted-foreground">{item.category}</span>
                <span className="mt-1 block font-medium text-foreground">{item.title}</span>
                <span className="mt-1 block line-clamp-2 text-sm leading-5 text-muted-foreground">{item.summary}</span>
              </button>
              <Button type="button" variant="ghost" size="icon" aria-label={`Open ${item.title}`} onClick={() => onOpen(item.id)}><ArrowUpRight aria-hidden="true" /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${item.title} from bookmarks`} onClick={() => onToggle(item.id)}><Bookmark aria-hidden="true" /></Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}