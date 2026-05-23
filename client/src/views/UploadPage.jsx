import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiPost } from "../lib/api";
import { RequireAuth } from "../ui/RequireAuth";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";

const CATEGORY_OPTIONS = [
  "",
  "Art",
  "Food",
  "Travel",
  "Fashion",
  "Design",
  "Photography",
  "Fitness",
];

export function UploadPage() {
  return (
    <RequireAuth>
      <UploadInner />
    </RequireAuth>
  );
}

function UploadInner() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );

  async function publish() {
    setError("");
    if (!file) return setError("Please select an image");
    if (!title.trim()) return setError("Title is required");
    setLoading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      form.append("title", title);
      form.append("description", description);
      form.append("category", category);
      const data = await apiPost("/posts", form);
      navigate(`/post/${data.post._id}`);
    } catch (err) {
      setError(err?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Upload</h1>
          <p className="text-sm text-zinc-300 mt-1">Share a new visual idea.</p>
        </div>
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-5">
          <div className="text-sm font-semibold">Image</div>
          <div className="text-sm text-zinc-300 mt-1">
            PNG/JPG/WEBP up to 8MB.
          </div>

          <label className="mt-4 block cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-4 hover:bg-white/10 transition">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="preview"
                  className="w-full rounded-2xl"
                />
              ) : (
                <div className="py-16 text-center text-sm text-zinc-300">
                  Click to choose an image
                </div>
              )}
            </div>
          </label>
        </div>

        <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-5 space-y-4">
          <div>
            <div className="text-xs text-zinc-300 mb-1">Title</div>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <div className="text-xs text-zinc-300 mb-1">Description</div>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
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

          {error ? <div className="text-sm text-red-300">{error}</div> : null}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="subtle"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={publish}
              disabled={loading || !title.trim()}
            >
              {loading ? "Uploading…" : "Publish"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
