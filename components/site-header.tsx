import { Mail } from "lucide-react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { navItems, profile } from "@/lib/data";
import { buttonPrimary, container } from "@/lib/ui";

export function SiteHeader() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ledger-ink focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <header
        id="top"
        className="border-b border-ledger-line bg-ledger-paper md:sticky md:top-0 md:z-30"
      >
        <div className={`${container} flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2`}>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-ledger-ink sm:min-h-9"
          >
            {profile.shortName}
          </a>
          <nav aria-label="Primary" className="w-full md:w-auto">
            <ul className="-mx-2 flex flex-wrap items-center gap-x-1 md:gap-x-4">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-ledger-muted transition-colors duration-150 hover:text-ledger-teal sm:min-h-9"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {/* Hidden under md: the hero and footer carry the email actions, and a hidden block leaves the tab order. */}
          <div className="hidden items-center gap-2 md:flex">
            <CopyEmailButton />
            <a href={`mailto:${profile.email}`} data-track="nav_email" className={buttonPrimary}>
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
