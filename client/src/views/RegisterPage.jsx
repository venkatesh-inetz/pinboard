import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiPost } from "../lib/api";
import { storeSession } from "../lib/auth";
import { AuthShell } from "../ui/AuthShell";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <AuthShell title="Create account" subtitle="Join to curate boards and share ideas.">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setLoading(true);
          try {
            const data = await apiPost("/auth/register", { username, email, password });
            storeSession(data.token, data.user);
            navigate("/", { replace: true });
          } catch (err) {
            setError(err?.message || "Registration failed");
          } finally {
            setLoading(false);
          }
        }}
      >
        <div>
          <div className="text-xs text-zinc-300 mb-1">Username</div>
          <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
          <div className="text-[11px] text-zinc-400 mt-1">Letters/numbers/underscore (3–24).</div>
        </div>
        <div>
          <div className="text-xs text-zinc-300 mb-1">Email</div>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </div>
        <div>
          <div className="text-xs text-zinc-300 mb-1">Password</div>
          <Input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />
          <div className="text-[11px] text-zinc-400 mt-1">At least 8 characters.</div>
        </div>
        {error ? <div className="text-sm text-red-300">{error}</div> : null}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Creating…" : "Create account"}
        </Button>
      </form>

      <div className="mt-5 text-sm text-zinc-300">
        Already have an account?{" "}
        <Link to="/login" className="text-white underline underline-offset-4">
          Sign in
        </Link>
      </div>
    </AuthShell>
  );
}
