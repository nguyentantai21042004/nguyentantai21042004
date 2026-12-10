// Shared class strings. Touch targets are 44px under `sm` and 36px from `sm` up.

export const container = "mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8";

export const sectionOuter = "border-t border-ledger-line py-12 sm:py-16";

export const eyebrow = "font-mono text-xs font-semibold uppercase text-ledger-teal";

export const h2 = "mt-2 font-sans tracking-tight text-2xl font-semibold leading-tight text-ledger-ink sm:text-[28px]";

export const body = "max-w-[65ch] text-[15px] leading-relaxed";

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors duration-150 sm:min-h-9";

export const buttonPrimary = `${button} border-ledger-teal bg-ledger-teal text-white hover:bg-ledger-teal-dark`;

export const buttonSecondary = `${button} border-ledger-line-strong bg-ledger-surface text-ledger-ink hover:border-ledger-teal`;

export const textLink =
  "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ledger-teal underline-offset-4 transition-colors duration-150 hover:underline sm:min-h-9";
