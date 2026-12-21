"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [note, setNote] = useState("Copy email");
  return (
    <button
      type="button"
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setNote("Copied");
        } catch {
          setNote("Copy failed, select it above");
        }
      }}
    >
      <span aria-live="polite">{note}</span>
    </button>
  );
}
