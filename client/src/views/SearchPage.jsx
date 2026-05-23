import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { apiGet } from "../lib/api";
import { Masonry } from "../ui/Masonry";
import { PostCard } from "../ui/PostCard";
import { EmptyState } from "../ui/EmptyState";
import { Button } from "../ui/Button";

const CATEGORIES = ["", "Art", "Food", "Travel", "Fashion", "Design", "Photography", "Fitness"];

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const category = (params.get("category") || "").trim();
  const sentinelRef = useRef(null);
  const [active, setActive] = useState(category);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => setActive(category), [category]);

  async function loadFirst() {
    setLoading(true);
    try {
      const data = await apiGet("/posts", { page: 1, limit: 24, q, category });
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
      const data = await apiGet("/posts", { page: nextPage, limit: 24, q, category });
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
  }, [q, category]);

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
  }, [hasMore, loadingMore, page, q, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-lg font-semibold tracking-tight">Search</div>
          <div className="text-sm text-zinc-300">
            {q ? `Results for “${q}”` : "Explore by category."}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const label = c || "All";
            const selected = active === c;
            return (
              <Button
                key={label}
                variant={selected ? "primary" : "subtle"}
                className="px-3 py-2"
                onClick={() => {
                  setActive(c);
                  setParams((prev) => {
                    const next = new URLSearchParams(prev);
                    if (c) next.set("category", c);
                    else next.delete("category");
                    return next;
                  });
                }}
              >
                {label}
              </Button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-zinc-300">Searching…</div>
      ) : posts.length ? (
        <>
          <Masonry>
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </Masonry>
          <div ref={sentinelRef} className="h-10" />
          {loadingMore ? <div className="text-sm text-zinc-300 text-center">Loading…</div> : null}
        </>
      ) : (
        <EmptyState title="No matches" subtitle="Try a different query or category." />
      )}
    </div>
  );
}
