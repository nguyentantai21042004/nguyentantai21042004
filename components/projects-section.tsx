"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { ProjectDialog } from "@/components/project-dialog";
import {
  projectCategories,
  projects,
  projectTrackId,
  type Project,
  type ProjectCategory,
} from "@/lib/data";
import { buttonSecondary, container, eyebrow, h2, sectionOuter, textLink } from "@/lib/ui";

function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: (project: Project, opener: HTMLElement) => void;
}) {
  const titleId = `project-${project.id}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col rounded-lg border border-ledger-line bg-ledger-surface p-5 transition-colors duration-150 hover:border-ledger-teal"
    >
      <p className="font-mono text-xs text-ledger-muted">
        {project.kind} · {project.year}
      </p>
      <h3 id={titleId} className="mt-2 font-sans tracking-tight text-xl font-semibold leading-tight text-ledger-ink">
        {project.name}
      </h3>
      <p className="mt-1 text-sm font-medium text-ledger-teal">{project.tagline}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-ledger-ink">{project.summary}</p>
      <p className="mt-3 font-mono text-xs leading-relaxed text-ledger-muted">
        {project.stack.join(", ")}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => onOpen(project, event.currentTarget)}
          data-track={projectTrackId(project, "details")}
          className={buttonSecondary}
        >
          <Maximize2 className="h-4 w-4 text-ledger-teal" aria-hidden="true" />
          <span>
            Details<span className="sr-only"> for {project.name}</span>
          </span>
        </button>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-track={projectTrackId(project, "repo")}
          className={textLink}
        >
          Repo
          <span className="sr-only"> for {project.name}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const [category, setCategory] = useState<ProjectCategory>("all");
  const [selected, setSelected] = useState<Project | null>(null);
  // Safari and Firefox on macOS do not focus a clicked button, so the native focus return of
  // <dialog> lands on body. The opener is remembered from the click and focused on close.
  const openerRef = useRef<HTMLElement | null>(null);

  function openProject(project: Project, opener: HTMLElement) {
    openerRef.current = opener;
    setSelected(project);
  }

  function closeProject() {
    setSelected(null);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener?.isConnected) opener.focus();
  }

  const visible =
    category === "all" ? projects : projects.filter((project) => project.category === category);

  return (
    <section id="projects" aria-labelledby="projects-title" className={sectionOuter}>
      <div className={container}>
        <p className={eyebrow}>Projects</p>
        <h2 id="projects-title" className={h2}>
          Thesis and personal projects
        </h2>

        <div
          role="group"
          aria-label="Filter projects by category"
          className="mt-6 flex flex-wrap gap-2"
        >
          {projectCategories.map((item) => {
            const active = item.id === category;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.id)}
                className={`inline-flex min-h-11 items-center rounded-md border px-3 text-sm font-semibold transition-colors duration-150 sm:min-h-9 ${
                  active
                    ? "border-ledger-teal bg-ledger-teal text-white"
                    : "border-ledger-line-strong bg-ledger-surface text-ledger-ink hover:border-ledger-teal"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p role="status" className="mt-3 font-mono text-xs text-ledger-muted">
          Showing {visible.length} of {projects.length} projects
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} onOpen={openProject} />
          ))}
        </div>

        <ProjectDialog project={selected} onClose={closeProject} />
      </div>
    </section>
  );
}
