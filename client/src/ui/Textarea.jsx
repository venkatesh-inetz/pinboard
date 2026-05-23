import React from "react";

export function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={
        "w-full min-h-24 rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-2 text-sm outline-none focus:ring-white/20 " +
        className
      }
      {...props}
    />
  );
}

