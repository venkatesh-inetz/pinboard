import React from "react";

export function EmptyState({ title = "Nothing here yet", subtitle = "Try a different search." }) {
  return (
    <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-10 text-center">
      <div className="text-lg font-semibold">{title}</div>
      <div className="text-sm text-zinc-300 mt-2">{subtitle}</div>
    </div>
  );
}

