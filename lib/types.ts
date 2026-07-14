export type PostVisibility = "public" | "private";

export type Author = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  image: string | null;
};

export type Post = {
  id: string;
  content: string;
  imageUrl: string | null;
  visibility: PostVisibility;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  author: Author;
  isLiked: boolean;
};

export type Comment = {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  likeCount: number;
  createdAt: string;
  author: Author;
  isLiked: boolean;
};

export type Liker = Author & { likedAt: string };

export type FeedPage = {
  items: Post[];
  nextCursor: string | null;
};

export type LikeTarget =
  | { type: "post"; postId: string }
  | { type: "comment"; commentId: string };

export type Profile = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  image: string | null;
  headline: string | null;
};

export type IncomingRequest = {
  id: string;
  createdAt: string;
  requester: Profile;
};

export type ConnectionState = "none" | "pending_sent" | "pending_received" | "connected";

export type UserSearchResult = {
  profile: Profile;
  connectionState: ConnectionState;
};
