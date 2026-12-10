import { education, skillGroups } from "@/lib/data";
import { container, eyebrow, h2, sectionOuter } from "@/lib/ui";

const card = "rounded-lg border border-ledger-line bg-ledger-surface p-5";

export function StackSection() {
  return (
    <section id="stack" aria-labelledby="stack-title" className={sectionOuter}>
      <div className={container}>
        <p className={eyebrow}>Stack and education</p>
        <h2 id="stack-title" className={h2}>
          What I work with
        </h2>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group) => (
            <div key={group.label} className={card}>
              <h3 className="text-base font-semibold text-ledger-ink">{group.label}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ledger-muted">{group.value}</p>
            </div>
          ))}
          <div className={card}>
            <h3 className="text-base font-semibold text-ledger-ink">Education</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ledger-muted">
              {education.school}, {education.degree}
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-ledger-muted">
              Languages: {education.languages}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
