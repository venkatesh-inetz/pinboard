import React from "react";

export function Input({ className = "", ...props }) {
  return (
    <input
      className={
        "w-full rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-2 text-sm outline-none focus:ring-white/20 " +
        className
      }
      {...props}
    />
  );
}

