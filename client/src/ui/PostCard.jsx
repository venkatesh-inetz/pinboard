import React from "react";
import { Link } from "react-router-dom";

import { publicAssetUrl } from "../lib/api";

export function PostCard({ post }) {
  return (
    <div className="break-inside-avoid mb-4 md:mb-5">
      <Link
        to={`/post/${post._id}`}
        className="group block overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10 hover:ring-white/20"
      >
        <div className="relative">
          <img
            src={publicAssetUrl(post.imageUrl)}
            alt={post.title}
            loading="lazy"
            className="w-full h-auto object-cover"
          />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition">
            <div className="text-sm font-semibold line-clamp-2">{post.title}</div>
            <div className="text-xs text-zinc-200 mt-1 flex items-center justify-between">
              <span className="truncate">{post.user?.username || "Unknown"}</span>
              <span className="shrink-0">{post.likesCount ?? 0} likes</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
