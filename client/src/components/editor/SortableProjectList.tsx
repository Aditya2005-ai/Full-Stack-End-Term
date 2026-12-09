"use client";

import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Sparkles,
  Star,
} from "lucide-react";
import { cn, formatCompactNumber } from "@/lib/utils";
import type { ProjectItem } from "@/types/portfolio";

interface SortableProjectCardProps {
  project: ProjectItem;
  onUpdate: (updated: ProjectItem) => void;
}

function SortableProjectCard({ project, onUpdate }: SortableProjectCardProps) {
  const [expanded, setExpanded] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isEdited = Boolean(project.summaryEdited || project.bulletsEdited);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-xl border transition-colors",
        isDragging
          ? "border-[#E8B878] bg-[#151A24] shadow-gold z-20"
          : "border-[rgba(232,184,120,0.16)] bg-[#0E1118]",
        !project.visible && "opacity-55"
      )}
    >
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label={`Reorder ${project.name}`}
            {...attributes}
            {...listeners}
            className="rounded p-1 text-[#9C968E] hover:bg-white/[0.06] hover:text-[#F3EFEA] cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-semibold text-[#F3EFEA]">
                {project.name}
              </span>
              {isEdited && (
                <span
                  title="Protected from non-destructive GitHub Sync"
                  className="rounded bg-[#E8B878]/18 px-1.5 py-0.5 font-mono text-[10px] text-[#E8B878]"
                >
                  Edited
                </span>
              )}
              {project.isCustom && (
                <span className="rounded bg-[#34D399]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#34D399]">
                  Custom
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] text-[#9C968E]">
              <span>{project.language || "Project"}</span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3 w-3 text-[#E8B878]" />
                {formatCompactNumber(project.stars)}
              </span>
              <span className="text-[#34D399]">ATS {project.score}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label={project.visible ? "Hide project" : "Show project"}
            onClick={() => onUpdate({ ...project, visible: !project.visible })}
            className="rounded-lg p-1.5 text-[#9C968E] hover:bg-white/[0.06] hover:text-[#F3EFEA] cursor-pointer"
          >
            {project.visible ? (
              <Eye className="h-4 w-4 text-[#34D399]" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? "Collapse project editor" : "Expand project editor"}
            onClick={() => setExpanded((v) => !v)}
            className="rounded-lg p-1.5 text-[#9C968E] hover:bg-white/[0.06] hover:text-[#F3EFEA] cursor-pointer"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/[0.07] p-3.5 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono text-[#9C968E]">
                AI Case-Study Summary
              </label>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#34D399]">
                <Sparkles className="h-3 w-3" /> Sync-Safe
              </span>
            </div>
            <textarea
              rows={3}
              value={project.aiSummary}
              onChange={(e) =>
                onUpdate({
                  ...project,
                  aiSummary: e.target.value,
                  summaryEdited: true,
                })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#07090E] p-2.5 text-xs text-[#F3EFEA] focus:border-[#E8B878] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#9C968E] mb-1">
              ATS Resume Bullet Points (1 per line)
            </label>
            <textarea
              rows={3}
              value={project.atsBullets.join("\n")}
              onChange={(e) =>
                onUpdate({
                  ...project,
                  atsBullets: e.target.value.split("\n"),
                  bulletsEdited: true,
                })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#07090E] p-2.5 text-xs text-[#F3EFEA] focus:border-[#E8B878] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-mono text-[#9C968E] mb-1">
                Live Demo URL
              </label>
              <input
                type="url"
                value={project.liveUrl || ""}
                onChange={(e) =>
                  onUpdate({ ...project, liveUrl: e.target.value })
                }
                placeholder="https://demo.dev"
                className="w-full rounded-lg border border-white/[0.1] bg-[#07090E] px-2.5 py-1.5 font-mono text-xs text-[#F3EFEA] focus:border-[#E8B878] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-[#9C968E] mb-1">
                Tech Stack (comma-separated)
              </label>
              <input
                type="text"
                value={project.techStack.join(", ")}
                onChange={(e) =>
                  onUpdate({
                    ...project,
                    techStack: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-white/[0.1] bg-[#07090E] px-2.5 py-1.5 font-mono text-xs text-[#F3EFEA] focus:border-[#E8B878] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SortableProjectListProps {
  projects: ProjectItem[];
  onChange: (nextProjects: ProjectItem[]) => void;
}

export function SortableProjectList({
  projects,
  onChange,
}: SortableProjectListProps) {
  const ordered = [...projects].sort((a, b) => a.order - b.order);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = ordered.findIndex((p) => p.id === active.id);
    const newIndex = ordered.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const moved = arrayMove(ordered, oldIndex, newIndex).map((p, idx) => ({
      ...p,
      order: idx,
    }));
    onChange(moved);
  }

  function handleAddCustomProject() {
    const id = `custom-${Date.now()}`;
    const newProj: ProjectItem = {
      id,
      repoId: Date.now(),
      name: "custom-architecture-case",
      fullName: "custom/architecture-case",
      description: "Custom engineering project added inside Studio.",
      aiSummary:
        "Architected a high-throughput service reducing p95 latency by 45% in production.",
      atsBullets: [
        "Designed resilient event pipeline handling 25k req/sec with automated failover.",
      ],
      summaryEdited: true,
      bulletsEdited: true,
      techStack: ["TypeScript", "Next.js", "PostgreSQL"],
      stars: 0,
      forks: 0,
      language: "TypeScript",
      repoUrl: "https://github.com",
      visible: true,
      featured: false,
      order: ordered.length,
      isCustom: true,
      score: 86,
      updatedAt: new Date().toISOString(),
    };
    onChange([...ordered, newProj]);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#9C968E]">
          Drag handles to reorder. <span className="text-[#E8B878]">Edited</span> fields survive GitHub Sync.
        </p>
        <button
          type="button"
          onClick={handleAddCustomProject}
          className="inline-flex items-center gap-1 rounded-lg border border-[rgba(232,184,120,0.25)] bg-[#0E1118] px-2.5 py-1.5 text-xs font-medium text-[#F3EFEA] hover:bg-white/[0.06] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-[#E8B878]" />
          Add Custom
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={ordered.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2.5">
            {ordered.map((project) => (
              <SortableProjectCard
                key={project.id}
                project={project}
                onUpdate={(updated) =>
                  onChange(
                    ordered.map((p) => (p.id === updated.id ? updated : p))
                  )
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
