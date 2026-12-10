import Image from "next/image";
import { experiences } from "@/lib/data";
import { body, container, eyebrow, h2, sectionOuter } from "@/lib/ui";

export function ExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-title" className={sectionOuter}>
      <div className={container}>
        <p className={eyebrow}>Experience</p>
        <h2 id="experience-title" className={h2}>
          Where I have worked
        </h2>

        <div className="mt-8 divide-y divide-ledger-line">
          {experiences.map((job) => (
            <article
              key={job.id}
              aria-labelledby={`experience-${job.id}`}
              className="grid gap-4 py-8 first:pt-0 last:pb-0 md:grid-cols-[180px_1fr] md:gap-8"
            >
              <div>
                <Image
                  src={job.logoPath}
                  alt=""
                  width={112}
                  height={28}
                  className="h-7 w-auto max-w-[112px] object-contain object-left"
                />
                <p className="mt-3 font-mono text-xs text-ledger-muted">{job.period}</p>
              </div>
              <div>
                <h3 id={`experience-${job.id}`} className="text-lg font-semibold text-ledger-ink">
                  {job.company}
                </h3>
                <p className="mt-1 text-[15px] font-medium text-ledger-teal">{job.role}</p>
                {job.blurb ? <p className={`${body} mt-2 text-ledger-muted`}>{job.blurb}</p> : null}
                <ul className="mt-4 list-disc space-y-3 pl-5 marker:text-ledger-teal">
                  {job.bullets.map((bullet) => (
                    <li key={bullet.label} className="pl-1 text-[15px] leading-relaxed text-ledger-ink">
                      <span className="font-semibold">{bullet.label}:</span> {bullet.text}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
