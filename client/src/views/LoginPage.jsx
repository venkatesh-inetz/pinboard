import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { apiPost } from "../lib/api";
import { storeSession } from "../lib/auth";
import { AuthShell } from "../ui/AuthShell";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to save, like, and upload your pins.">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setLoading(true);
          try {
            const data = await apiPost("/auth/login", { email, password });
            storeSession(data.token, data.user);
            navigate(location.state?.from || "/", { replace: true });
          } catch (err) {
            setError(err?.message || "Login failed");
          } finally {
            setLoading(false);
          }
        }}
      >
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
        </div>
        {error ? <div className="text-sm text-red-300">{error}</div> : null}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="mt-5 text-sm text-zinc-300">
        New here?{" "}
        <Link to="/register" className="text-white underline underline-offset-4">
          Create an account
        </Link>
      </div>
    </AuthShell>
  );
}
