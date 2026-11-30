import React from "react";

export default function VegIndicator({ isVeg }) {
  return isVeg ? (
    <span
      className="inline-flex items-center justify-center w-5 h-5 border-2 border-emerald-700 rounded-sm bg-white"
      role="img"
      aria-label="Vegetarian item"
      title="Vegetarian"
    >
      <span className="w-2.5 h-2.5 rounded-full bg-emerald-700" />
    </span>
  ) : (
    <span
      className="inline-flex items-center justify-center w-5 h-5 border-2 border-red-700 rounded-sm bg-white"
      role="img"
      aria-label="Non-Vegetarian item"
      title="Non-Vegetarian"
    >
      <svg className="w-3 h-3 text-red-700 fill-current" viewBox="0 0 12 12" aria-hidden="true">
        <polygon points="6,1 11,11 1,11" />
      </svg>
    </span>
  );
}
