import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { apiDelete, apiGet, apiPost, publicAssetUrl } from "../lib/api";
import { getStoredUser } from "../lib/auth";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Avatar } from "../ui/Avatar";

export function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const me = useMemo(() => getStoredUser(), []);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await apiGet(`/posts/${id}`);
      setPost(data.post);
      setComments(data.comments || []);
    } catch (e) {
      setError(e?.message || "Failed to load post");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <div className="text-sm text-zinc-300">Loading…</div>;
  if (error) return <div className="text-sm text-red-300">{error}</div>;
  if (!post) return <div className="text-sm text-zinc-300">Not found.</div>;

  const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
  const likedByMe = me?.id ? (post.likes || []).some((x) => String(x) === me.id) : false;
  const isOwner = me?.id && post.user?._id && me.id === post.user._id;
  const saved = (() => {
    try {
      const raw = localStorage.getItem("pinboard_saved") || "[]";
      const ids = JSON.parse(raw);
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  })();
  const savedByMe = me?.id ? saved.includes(id) : false;

  return (
    <div className="max-w-5xl mx-auto grid lg:grid-cols-[1.25fr_0.9fr] gap-6">
      <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 overflow-hidden">
        <img src={publicAssetUrl(post.imageUrl)} alt={post.title} className="w-full h-auto" />
      </div>

      <div className="space-y-4">
        <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-5">
          <div className="flex items-center justify-between gap-3">
            <Link to={`/u/${post.user?._id}`} className="flex items-center gap-3">
              <Avatar alt={post.user?.username} />
              <div>
                <div className="text-sm font-semibold">{post.user?.username || "Unknown"}</div>
                <div className="text-xs text-zinc-300">{post.category || "Uncategorized"}</div>
              </div>
            </Link>
            <div className="text-xs text-zinc-300">{likesCount} likes</div>
          </div>

          <div className="mt-4">
            <div className="text-xl font-semibold tracking-tight">{post.title}</div>
            {post.description ? <div className="text-sm text-zinc-200 mt-2">{post.description}</div> : null}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              variant={likedByMe ? "primary" : "subtle"}
              onClick={async () => {
                if (!me) return;
                setBusy(true);
                try {
                  await apiPost(`/posts/${id}/like`);
                  await load();
                } finally {
                  setBusy(false);
                }
              }}
              disabled={!me || busy}
              title={!me ? "Sign in to like" : "Like"}
            >
              {likedByMe ? "Liked" : "Like"}
            </Button>
            <Button
              variant={savedByMe ? "primary" : "subtle"}
              onClick={async () => {
                if (!me) return;
                setBusy(true);
                try {
                  const data = await apiPost(`/posts/${id}/save`);
                  const next = data.saved ? Array.from(new Set(saved.concat(id))) : saved.filter((x) => x !== id);
                  localStorage.setItem("pinboard_saved", JSON.stringify(next));
                  await load();
                } finally {
                  setBusy(false);
                }
              }}
              disabled={!me || busy}
              title={!me ? "Sign in to save" : "Save"}
            >
              {savedByMe ? "Saved" : "Save"}
            </Button>

            {isOwner ? (
              <>
                <Button variant="subtle" onClick={() => navigate(`/edit/${id}`)} disabled={busy}>
                  Edit
                </Button>
                <Button
                  variant="danger"
                  onClick={async () => {
                    const ok = window.confirm("Delete this post permanently?");
                    if (!ok) return;
                    setBusy(true);
                    try {
                      await apiDelete(`/posts/${id}`);
                      navigate(`/u/${me.id}`, { replace: true });
                    } catch (e) {
                      setError(e?.message || "Delete failed");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  disabled={busy}
                >
                  Delete
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-5">
          <div className="text-sm font-semibold">Comments</div>

          <div className="mt-3 space-y-3">
            {me ? (
              <form
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const text = commentText.trim();
                  if (!text) return;
                  setBusy(true);
                  try {
                    await apiPost(`/posts/${id}/comments`, { text });
                    setCommentText("");
                    await load();
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <Input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment…"
                />
                <Button type="submit" disabled={busy}>
                  Post
                </Button>
              </form>
            ) : (
              <div className="text-sm text-zinc-300">
                <Link to="/login" className="underline underline-offset-4 text-white">
                  Sign in
                </Link>{" "}
                to comment.
              </div>
            )}

            <div className="space-y-3">
              {(comments || []).map((c) => (
                <div key={c._id} className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-3">
                  <div className="flex items-center gap-2">
                    <Avatar alt={c.user?.username} className="h-8 w-8 rounded-xl" />
                    <div className="text-sm font-semibold">{c.user?.username || "Unknown"}</div>
                    <div className="text-xs text-zinc-400 ml-auto">
                      {new Date(c.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-sm text-zinc-200 mt-2 whitespace-pre-wrap">{c.text}</div>
                </div>
              ))}
              {!comments?.length ? (
                <div className="text-sm text-zinc-300">Be the first to comment.</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
