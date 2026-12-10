import Image from "next/image";
import { Download, Github, Linkedin, Mail } from "lucide-react";
import { hero, profile, proofPoints } from "@/lib/data";
import { body, buttonPrimary, buttonSecondary, container } from "@/lib/ui";

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="py-10 sm:py-14 lg:py-16">
      <div className={container}>
        <div className="flex items-center gap-4">
          <Image
            src={profile.avatarPath}
            alt={`Portrait of ${profile.name}`}
            width={96}
            height={96}
            priority
            className="h-16 w-16 shrink-0 rounded-full border border-ledger-line object-cover sm:h-20 sm:w-20"
          />
          <p className="font-mono text-xs leading-relaxed text-ledger-amber-text">
            {profile.name}
            <br />
            {profile.location}
          </p>
        </div>

        <h1
          id="hero-title"
          className="mt-6 max-w-3xl text-balance font-sans tracking-tight text-3xl font-semibold leading-[1.08] text-ledger-ink sm:text-4xl lg:text-5xl"
        >
          {hero.headline}
        </h1>
        <p className={`${body} mt-5 text-ledger-muted`}>{hero.intro}</p>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={profile.cvPath}
            download
            data-track="hero_download_cv"
            className={buttonPrimary}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download CV (PDF)
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            data-track="hero_github"
            className={buttonSecondary}
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            data-track="hero_linkedin"
            className={buttonSecondary}
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
            LinkedIn
          </a>
          <a href={`mailto:${profile.email}`} data-track="hero_email" className={buttonSecondary}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email
          </a>
        </div>

        <ul
          aria-label="Proof points"
          className="mt-10 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4"
        >
          {proofPoints.map((point) => (
            <li
              key={point.label}
              className="rounded-lg border border-ledger-line bg-ledger-surface p-4"
            >
              <p className="font-sans tracking-tight text-3xl font-semibold leading-none text-ledger-teal">
                {point.value}
              </p>
              <p className="mt-2 text-sm leading-snug text-ledger-ink">{point.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
