import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { apiGet } from "../lib/api";
import { getStoredUser } from "../lib/auth";
import { Masonry } from "../ui/Masonry";
import { PostCard } from "../ui/PostCard";
import { EmptyState } from "../ui/EmptyState";
import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";

export function ProfilePage() {
  const { id } = useParams();
  const me = useMemo(() => getStoredUser(), []);
  const isMe = me?.id === id;
  const [tab, setTab] = useState("posts");
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loadingList, setLoadingList] = useState(true);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setLoadingUser(true);
    apiGet(`/users/${id}`)
      .then((data) => setUser(data.user))
      .finally(() => setLoadingUser(false));
  }, [id]);

  async function loadFirst() {
    setLoadingList(true);
    setHasMore(true);
    try {
      const endpoint = tab === "saved" ? `/users/${id}/saved` : `/users/${id}/posts`;
      const data = await apiGet(endpoint, { page: 1, limit: 24 });
      setPosts(data.posts || []);
      setPage(1);
      setHasMore((data.posts || []).length > 0);
    } finally {
      setLoadingList(false);
    }
  }

  async function loadMore() {
    if (!hasMore) return;
    setLoadingList(true);
    try {
      const nextPage = page + 1;
      const endpoint = tab === "saved" ? `/users/${id}/saved` : `/users/${id}/posts`;
      const data = await apiGet(endpoint, { page: nextPage, limit: 24 });
      const next = data.posts || [];
      setPosts((prev) => prev.concat(next));
      setPage(nextPage);
      if (!next.length) setHasMore(false);
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    loadFirst();
  }, [id, tab]);

  if (loadingUser) return <div className="text-sm text-zinc-300">Loading profile…</div>;
  if (!user) return <div className="text-sm text-red-300">Failed to load user.</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar alt={user.username} className="h-14 w-14 rounded-3xl" />
            <div>
              <div className="text-xl font-semibold tracking-tight">{user.username}</div>
              <div className="text-sm text-zinc-300 mt-1">
                {user.bio || "No bio yet."}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isMe ? (
              <Link to="/upload">
                <Button>Upload</Button>
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Button
            variant={tab === "posts" ? "primary" : "subtle"}
            onClick={() => setTab("posts")}
          >
            Posts
          </Button>
          <Button
            variant={tab === "saved" ? "primary" : "subtle"}
            onClick={() => setTab("saved")}
          >
            Saved
          </Button>
        </div>
      </div>

      {loadingList && page === 1 ? (
        <div className="text-sm text-zinc-300">Loading…</div>
      ) : posts.length ? (
        <Masonry>
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </Masonry>
      ) : (
        <EmptyState
          title={tab === "saved" ? "No saved posts" : "No posts yet"}
          subtitle={tab === "saved" ? "Save posts to see them here." : "Upload your first post."}
        />
      )}

      {hasMore ? (
        <div className="text-center">
          <Button variant="subtle" onClick={loadMore} disabled={loadingList}>
            {loadingList ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
