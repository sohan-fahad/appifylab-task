"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export function LikeButton({
  isLiked,
  likeCount,
  onToggle,
  onShowLikers,
  disabled,
}: {
  isLiked: boolean;
  likeCount: number;
  onToggle: () => void;
  onShowLikers: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        className={cn(
          "flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted disabled:opacity-50",
          isLiked && "text-red-500 hover:text-red-500"
        )}
      >
        <Heart className={cn("size-4", isLiked && "fill-current")} />
        {isLiked ? "Liked" : "Like"}
      </button>
      {likeCount > 0 && (
        <button
          type="button"
          onClick={onShowLikers}
          className="text-xs text-muted-foreground hover:underline"
        >
          {likeCount} {likeCount === 1 ? "like" : "likes"}
        </button>
      )}
    </div>
  );
}
