import React, { useEffect, useRef, useState } from "react";
import { apiGet } from "../lib/api";
import { Masonry } from "../ui/Masonry";
import { PostCard } from "../ui/PostCard";
import { EmptyState } from "../ui/EmptyState";

export function HomePage() {
  const sentinelRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  async function loadFirst() {
    setLoading(true);
    try {
      const data = await apiGet("/posts", { page: 1, limit: 24 });
      setPosts(data.posts || []);
      setPage(1);
      setHasMore((data.posts || []).length > 0);
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await apiGet("/posts", { page: nextPage, limit: 24 });
      const next = data.posts || [];
      setPosts((prev) => prev.concat(next));
      setPage(nextPage);
      if (!next.length) setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    loadFirst();
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "800px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loadingMore, page]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Discover</h1>
          <p className="text-sm text-zinc-300 mt-1">Fresh ideas from the community.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-zinc-300">Loading feed…</div>
      ) : posts.length ? (
        <>
          <Masonry>
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </Masonry>
          <div ref={sentinelRef} className="h-10" />
          {loadingMore ? (
            <div className="text-sm text-zinc-300 text-center">Loading more…</div>
          ) : null}
        </>
      ) : (
        <EmptyState title="No posts yet" subtitle="Be the first to upload something great." />
      )}
    </div>
  );
}
