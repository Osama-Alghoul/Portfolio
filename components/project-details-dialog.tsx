"use client";

// Full project description in a modal. Loaded on demand by project-card.tsx, so Radix Dialog
// (focus trap, scroll lock, portal) is not part of the home page's first-load JavaScript.
import Image from "next/image";
import type { ReactNode, RefObject } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Project } from "@/lib/projects";

export default function ProjectDetailsDialog({
  project,
  open,
  onOpenChange,
  returnFocusRef,
  actions,
}: {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The "more" button that opened the dialog; focus goes back to it on close. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  actions: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          returnFocusRef.current?.focus();
        }}
        className="loot-card max-w-2xl max-h-[90vh] overflow-y-auto gap-0 p-0 border-2 border-[hsl(var(--card-accent)/0.5)] bg-[#070b14] text-white sm:rounded-xl [&>button:last-child]:rounded-full [&>button:last-child]:bg-black/70 [&>button:last-child]:p-1.5 [&>button:last-child]:text-white [&>button:last-child]:opacity-100"
      >
        <div className="aspect-video relative shrink-0">
          <Image
            src={project.image || "/placeholder.svg"}
            alt={`Screenshot of ${project.title}`}
            fill
            sizes="(min-width: 672px) 672px, 100vw"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#070b14] via-transparent to-transparent" />
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <DialogTitle className="loot-title text-2xl sm:text-3xl font-black tracking-tight">
            {project.title}
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base text-gray-300 leading-relaxed">
            {project.description}
          </DialogDescription>

          {project.stats && (
            <dl className="grid grid-cols-2 gap-2">
              {project.stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <dt className="text-[9px] uppercase tracking-widest text-gray-500">
                    {s.label}
                  </dt>
                  <dd className="loot-title text-sm font-black">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-white/5 border border-white/10 text-white/60 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5"
              >
                {tag}
              </Badge>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">{actions}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
