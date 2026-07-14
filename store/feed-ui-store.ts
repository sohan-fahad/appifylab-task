import { create } from "zustand";
import type { LikeTarget } from "@/lib/types";

type FeedUiState = {
  openCommentPostIds: Set<string>;
  toggleComments: (postId: string) => void;
  likersTarget: LikeTarget | null;
  openLikers: (target: LikeTarget) => void;
  closeLikers: () => void;
  replyTarget: { commentId: string; authorName: string } | null;
  setReplyTarget: (target: { commentId: string; authorName: string } | null) => void;
};

export const useFeedUiStore = create<FeedUiState>((set) => ({
  openCommentPostIds: new Set(),
  toggleComments: (postId) =>
    set((state) => {
      const next = new Set(state.openCommentPostIds);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      return { openCommentPostIds: next };
    }),
  likersTarget: null,
  openLikers: (target) => set({ likersTarget: target }),
  closeLikers: () => set({ likersTarget: null }),
  replyTarget: null,
  setReplyTarget: (target) => set({ replyTarget: target }),
}));
