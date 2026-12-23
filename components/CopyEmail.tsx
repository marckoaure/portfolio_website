"use client";

import { useEffect, useRef, useState } from "react";

const SAY = { idle: "Copy", done: "Copied", failed: "Select it to copy" };

export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<keyof typeof SAY>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("done");
    } catch {
      setState("failed"); // clipboard blocked: the address next to it still works
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button type="button" onClick={copy} className="btn btn-line" aria-label="Copy email address">
      <span aria-live="polite">{SAY[state]}</span>
    </button>
  );
}
