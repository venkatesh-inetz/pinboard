import React from "react";

export function Avatar({ src, alt, className }) {
  return (
    <div
      className={
        "h-10 w-10 rounded-2xl bg-white/10 ring-1 ring-white/10 overflow-hidden grid place-items-center text-sm font-semibold " +
        (className || "")
      }
    >
      {src ? <img src={src} alt={alt || "avatar"} className="h-full w-full object-cover" /> : alt?.[0]}
    </div>
  );
}
