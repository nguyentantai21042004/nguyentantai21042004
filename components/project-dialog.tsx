"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { Github, X } from "lucide-react";
import { projectTrackId, type Project } from "@/lib/data";
import { buttonPrimary, buttonSecondary } from "@/lib/ui";

const subheading = "font-mono text-xs font-semibold uppercase text-ledger-muted";
const paragraph = "mt-2 text-[15px] leading-relaxed text-ledger-ink";

export function ProjectDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) {
      dialog.showModal();
      // The same element serves every project, so it keeps the previous scroll offset.
      dialog.scrollTop = 0;
    }
    if (!project && dialog.open) dialog.close();
  }, [project]);

  // A click on the backdrop targets the dialog element itself. The same happens on the dialog's
  // own scrollbar, so only close when the pointer is outside the dialog box.
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const outside =
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom;
    if (outside) event.currentTarget.close();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-lg border border-ledger-line bg-ledger-surface p-0 text-ledger-ink backdrop:bg-ledger-ink/70"
    >
      {project ? (
        <div className="p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs text-ledger-muted">
                {project.kind} · {project.year}
              </p>
              <h2
                id="project-dialog-title"
                className="mt-1 font-sans tracking-tight text-2xl font-semibold leading-tight"
              >
                {project.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-ledger-teal">{project.tagline}</p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close project details"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-ledger-line-strong bg-ledger-surface text-ledger-ink transition-colors duration-150 hover:border-ledger-teal sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 space-y-6">
            <section aria-labelledby="dialog-problem">
              <h3 id="dialog-problem" className={subheading}>
                Problem
              </h3>
              <p className={paragraph}>{project.problem}</p>
            </section>

            <section aria-labelledby="dialog-architecture">
              <h3 id="dialog-architecture" className={subheading}>
                How it is built
              </h3>
              <p className={paragraph}>{project.architecture}</p>
            </section>

            <section aria-labelledby="dialog-highlights">
              <h3 id="dialog-highlights" className={subheading}>
                Highlights
              </h3>
              <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-ledger-teal">
                {project.highlights.map((item) => (
                  <li key={item} className="pl-1 text-[15px] leading-relaxed text-ledger-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {project.services ? (
              <section aria-labelledby="dialog-services">
                <h3 id="dialog-services" className={subheading}>
                  Services
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {project.services.map((service) => (
                    <li
                      key={service}
                      className="rounded-md border border-ledger-line bg-ledger-paper px-2 py-1 font-mono text-xs text-ledger-ink"
                    >
                      {service}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="dialog-stack">
              <h3 id="dialog-stack" className={subheading}>
                Stack
              </h3>
              <p className="mt-2 font-mono text-xs leading-relaxed text-ledger-ink">
                {project.stack.join(", ")}
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-ledger-line pt-5">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-track={projectTrackId(project, "repo")}
              className={buttonPrimary}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              Repository
            </a>
            {project.secondaryRepoUrl ? (
              <a
                href={project.secondaryRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-track={projectTrackId(project, "repo_secondary")}
                className={buttonSecondary}
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                Second repository
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
