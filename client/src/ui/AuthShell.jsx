import React from "react";
import { Link } from "react-router-dom";

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white/5 ring-1 ring-white/10 p-7 shadow-soft">
        <Link to="/" className="text-sm text-zinc-300 hover:text-white">
          ← Back
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight mt-3">{title}</h1>
        <p className="text-sm text-zinc-300 mt-1">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
