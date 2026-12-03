"use client";

import { useEffect, useState } from "react";

export function CountdownBadge({ endsAt }: { endsAt: string | null }) {
  const [text, setText] = useState("21:03:28");

  useEffect(() => {
    if (!endsAt) return;
    const endMs = new Date(endsAt).getTime();
    if (!Number.isFinite(endMs)) return;

    const tick = () => {
      const diff = Math.max(0, endMs - Date.now());
      const h = Math.floor(diff / 3_600_000);
      const m = Math.floor((diff % 3_600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1_000);
      setText(
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return (
    <span className="inline-flex items-center gap-1 rounded bg-amber-300 px-2 py-0.5 text-xs font-extrabold text-gray-900 tabular-nums">
      Ends in {text}
    </span>
  );
}