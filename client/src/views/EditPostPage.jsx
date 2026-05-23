import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { apiGet, apiPatch, apiPatchForm } from "../lib/api";
import { getStoredUser } from "../lib/auth";
import { RequireAuth } from "../ui/RequireAuth";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";

const CATEGORY_OPTIONS = ["", "Art", "Food", "Travel", "Fashion", "Design", "Photography", "Fitness"];

export function EditPostPage() {
  return (
    <RequireAuth>
      <EditInner />
    </RequireAuth>
  );
}

function EditInner() {
  const { id } = useParams();
  const navigate = useNavigate();
  const me = useMemo(() => getStoredUser(), []);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    apiGet(`/posts/${id}`)
      .then((data) => {
        if (cancelled) return;
        const p = data.post;
        if (me?.id && p?.user?._id && me.id !== p.user._id) {
          setError("You can only edit your own post.");
          return;
        }
        setTitle(p.title || "");
        setDescription(p.description || "");
        setCategory(p.category || "");
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || "Failed to load post");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, me?.id]);

  async function save() {
    setError("");
    if (!title.trim()) return setError("Title is required");
    setSaving(true);
    try {
      if (file) {
        const form = new FormData();
        form.append("title", title);
        form.append("description", description);
        form.append("category", category);
        form.append("image", file);
        await apiPatchForm(`/posts/${id}`, form);
      } else {
        await apiPatch(`/posts/${id}`, { title, description, category });
      }
      navigate(`/post/${id}`, { replace: true });
    } catch (e) {
      setError(e?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="text-sm text-zinc-300">Loading…</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit post</h1>
        <p className="text-sm text-zinc-300 mt-1">Update details or replace the image.</p>
      </div>

      <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-5 space-y-4">
        <div>
          <div className="text-xs text-zinc-300 mb-1">Title</div>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <div className="text-xs text-zinc-300 mb-1">Description</div>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <div className="text-xs text-zinc-300 mb-1">Category</div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-2xl bg-zinc-950 text-zinc-100 ring-1 ring-white/10 px-4 py-2 text-sm outline-none focus:ring-white/20"
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c || "all"} value={c} className="bg-zinc-950 text-zinc-100">
                {c || "None"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="text-xs text-zinc-300 mb-1">Replace image (optional)</div>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </div>

        {error ? <div className="text-sm text-red-300">{error}</div> : null}

        <div className="flex gap-2">
          <Button variant="subtle" onClick={() => navigate(-1)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || !title.trim()}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}

