"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeedUiStore } from "@/store/feed-ui-store";
import { useLikers } from "@/hooks/use-likers";
import { AuthorAvatar } from "./author-avatar";

export function LikersDialog() {
  const target = useFeedUiStore((state) => state.likersTarget);
  const closeLikers = useFeedUiStore((state) => state.closeLikers);
  const { data, isLoading } = useLikers(target);

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && closeLikers()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Liked by</DialogTitle>
        </DialogHeader>
        <div className="max-h-80 space-y-3 overflow-y-auto">
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}

          {!isLoading && data?.items.length === 0 && (
            <p className="text-sm text-muted-foreground">No likes yet.</p>
          )}

          {data?.items.map((liker) => (
            <div key={liker.id} className="flex items-center gap-3">
              <AuthorAvatar author={liker} className="size-9" />
              <span className="text-sm font-medium">{liker.name}</span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
