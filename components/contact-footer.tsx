import { Download, Github, Linkedin } from "lucide-react";
import { profile, trackingNotice } from "@/lib/data";
import { container } from "@/lib/ui";

const link =
  "inline-flex min-h-11 items-center gap-2 rounded-md border border-white/30 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:border-ledger-amber-on-dark hover:text-ledger-amber-on-dark sm:min-h-9";

export function ContactFooter() {
  return (
    <footer id="contact" className="on-dark bg-ledger-ink py-12 text-ledger-paper sm:py-16">
      <div className={container}>
        <h2 className="font-sans tracking-tight text-2xl font-semibold leading-tight sm:text-[28px]">Contact</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ledger-paper">
          The quickest way to reach me is email:{" "}
          <a
            href={`mailto:${profile.email}`}
            data-track="contact_email"
            className="font-semibold text-ledger-amber-on-dark underline underline-offset-4"
          >
            {profile.email}
          </a>
        </p>

        <ul className="mt-6 flex flex-wrap gap-3">
          <li>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              data-track="contact_linkedin"
              className={link}
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              data-track="contact_github"
              className={link}
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              GitHub
            </a>
          </li>
          <li>
            <a
              href={profile.cvPath}
              download
              data-track="contact_download_cv"
              className={link}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download CV (PDF)
            </a>
          </li>
        </ul>

        <p className="mt-10 max-w-[65ch] border-t border-white/20 pt-5 text-xs leading-relaxed text-[#c9c4b8]">
          {trackingNotice}
        </p>
      </div>
    </footer>
  );
}
