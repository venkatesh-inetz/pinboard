import React, { useEffect, useMemo, useState } from "react";
import { Outlet, Link, useNavigate, useSearchParams } from "react-router-dom";

import { clearSession, getStoredToken, getStoredUser } from "../lib/auth";
import { apiGet } from "../lib/api";

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="h-9 w-9 rounded-2xl bg-white/10 ring-1 ring-white/10 grid place-items-center">
        P
      </span>
      <span className="hidden sm:block">Pinboard</span>
    </Link>
  );
}

export function AppLayout() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [user, setUser] = useState(() => getStoredUser());
  const token = useMemo(() => getStoredToken(), []);

  useEffect(() => {
    if (!token) return;
    apiGet("/auth/me")
      .then((data) => {
        const u = data.user;
        setUser({ id: u._id, username: u.username, email: u.email, avatarUrl: u.avatarUrl });
        localStorage.setItem("pinboard_user", JSON.stringify({ id: u._id, username: u.username, email: u.email, avatarUrl: u.avatarUrl }));
        localStorage.setItem("pinboard_saved", JSON.stringify((u.savedPosts || []).map((x) => x.toString())));
      })
      .catch(() => {
        clearSession();
        setUser(null);
      });
  }, [token]);

  const q = searchParams.get("q") || "";

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 backdrop-blur bg-zinc-950/70 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
          <Logo />
          <div className="flex-1" />

          <form
            className="hidden md:block w-[420px] max-w-[45vw]"
            onSubmit={(e) => {
              e.preventDefault();
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                const value = e.currentTarget.q.value.trim();
                if (value) next.set("q", value);
                else next.delete("q");
                return next;
              });
              navigate(`/search?q=${encodeURIComponent(e.currentTarget.q.value.trim())}`);
            }}
          >
            <input
              name="q"
              defaultValue={q}
              placeholder="Search ideas, categories, titles…"
              className="w-full rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-2 text-sm outline-none focus:ring-white/20"
            />
          </form>

          <Link
            to="/upload"
            className="px-3 py-2 rounded-xl bg-white text-zinc-950 text-sm font-semibold hover:opacity-90"
          >
            Upload
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={`/u/${user.id}`}
                className="px-3 py-2 rounded-xl bg-white/5 ring-1 ring-white/10 text-sm hover:bg-white/10"
              >
                Profile
              </Link>
              <button
                className="px-3 py-2 rounded-xl bg-white/5 ring-1 ring-white/10 text-sm hover:bg-white/10"
                onClick={() => {
                  clearSession();
                  setUser(null);
                  navigate("/login");
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3 py-2 rounded-xl bg-white/5 ring-1 ring-white/10 text-sm hover:bg-white/10"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet context={{ user, setUser }} />
      </main>
    </div>
  );
}
