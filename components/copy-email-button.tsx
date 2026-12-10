"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { profile } from "@/lib/data";
import { buttonSecondary } from "@/lib/ui";

type CopyState = "idle" | "copied" | "failed";

const RESET_MS = 2000;

const labels: Record<CopyState, string> = {
  idle: "Copy email",
  copied: "Copied",
  failed: "Copy failed",
};

export function CopyEmailButton() {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    let next: CopyState = "failed";
    try {
      await navigator.clipboard.writeText(profile.email);
      next = "copied";
    } catch {
      next = "failed";
    }
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), RESET_MS);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void copy()}
        data-track="copy_email_button"
        className={buttonSecondary}
      >
        {state === "copied" ? (
          <Check className="h-4 w-4 text-ledger-teal" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4 text-ledger-muted" aria-hidden="true" />
        )}
        <span>{labels[state]}</span>
      </button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : state === "copied" ? "Email address copied" : "Could not copy the email address"}
      </span>
    </>
  );
}
