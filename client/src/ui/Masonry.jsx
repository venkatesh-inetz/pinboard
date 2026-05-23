import React from "react";

export function Masonry({ children, className = "" }) {
  return (
    <div
      className={`columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 md:gap-5 [column-fill:_balance] ${className}`}
    >
      {children}
    </div>
  );
}
