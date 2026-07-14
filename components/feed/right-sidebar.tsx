import { Card, CardContent } from "@/components/ui/card";
import { MightLikeCard } from "./might-like-card";
import { FriendsSearch } from "./friends-search";
import { listFriends, listSuggestedUsers } from "@/lib/data/connections";

export async function RightSidebar({ viewerId }: { viewerId: string }) {
  const [spotlight] = await listSuggestedUsers({ viewerId, limit: 1 });
  const friends = await listFriends({ viewerId, limit: 8 });

  return (
    <div className="hidden space-y-4 xl:sticky xl:top-22 xl:col-span-3 xl:block xl:max-h-dvh xl:overflow-y-auto xl:pb-28">
      {spotlight && <MightLikeCard person={spotlight} />}

      <Card className="gap-0 py-6">
        <CardContent className="px-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="text-base font-semibold">Your Friends</h4>
            <button type="button" className="text-xs font-medium text-primary">
              See All
            </button>
          </div>
          <FriendsSearch friends={friends} />
        </CardContent>
      </Card>
    </div>
  );
}
