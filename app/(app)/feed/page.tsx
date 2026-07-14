import { requireSession } from "@/lib/session";
import { PostComposer } from "@/components/feed/post-composer";
import { PostList } from "@/components/feed/post-list";
import { LikersDialog } from "@/components/feed/likers-dialog";
import { LeftSidebar } from "@/components/feed/left-sidebar";
import { RightSidebar } from "@/components/feed/right-sidebar";
import { StoriesRow } from "@/components/feed/stories-row";

export default async function FeedPage() {
  const session = await requireSession();

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <LeftSidebar viewerId={session.user.id} />
      <div className="xl:col-span-6">
        <StoriesRow />
        <PostComposer />
        <PostList />
        <LikersDialog />
      </div>
      <RightSidebar viewerId={session.user.id} />
    </div>
  );
}
