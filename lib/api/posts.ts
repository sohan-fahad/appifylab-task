import { apiFetch } from "./client";
import type {
  Comment,
  FeedPage,
  Liker,
  Post,
  PostVisibility,
} from "@/lib/types";

export function fetchFeed(cursor: string | null) {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  return apiFetch<FeedPage>(`/api/posts?${params.toString()}`);
}

export function createPostRequest(input: {
  content: string;
  imageUrl?: string;
  visibility: PostVisibility;
}) {
  return apiFetch<Post>("/api/posts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function likePostRequest(postId: string) {
  return apiFetch<{ ok: true }>(`/api/posts/${postId}/likes`, { method: "POST" });
}

export function unlikePostRequest(postId: string) {
  return apiFetch<{ ok: true }>(`/api/posts/${postId}/likes`, { method: "DELETE" });
}

export function fetchPostLikers(postId: string) {
  return apiFetch<{ items: Liker[] }>(`/api/posts/${postId}/likes`);
}

export function fetchComments(postId: string) {
  return apiFetch<{ items: Comment[] }>(`/api/posts/${postId}/comments`);
}

export function createCommentRequest(postId: string, content: string) {
  return apiFetch<Comment>(`/api/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function createReplyRequest(commentId: string, content: string) {
  return apiFetch<Comment>(`/api/comments/${commentId}/replies`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function likeCommentRequest(commentId: string) {
  return apiFetch<{ ok: true }>(`/api/comments/${commentId}/likes`, { method: "POST" });
}

export function unlikeCommentRequest(commentId: string) {
  return apiFetch<{ ok: true }>(`/api/comments/${commentId}/likes`, { method: "DELETE" });
}

export function fetchCommentLikers(commentId: string) {
  return apiFetch<{ items: Liker[] }>(`/api/comments/${commentId}/likes`);
}

export async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/upload", { method: "POST", body: formData });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "Upload failed");
  }
  return response.json() as Promise<{ url: string }>;
}
