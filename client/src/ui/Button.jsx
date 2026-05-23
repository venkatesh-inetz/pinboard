import React from "react";

export function Button({ className = "", variant = "primary", ...props }) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-white/20 disabled:opacity-60 disabled:cursor-not-allowed";
  const v =
    variant === "subtle"
      ? "bg-white/5 ring-1 ring-white/10 hover:bg-white/10"
      : variant === "danger"
        ? "bg-red-500 text-white hover:bg-red-400"
        : "bg-white text-zinc-950 hover:opacity-90";
  return <button className={`${base} ${v} ${className}`} {...props} />;
}

