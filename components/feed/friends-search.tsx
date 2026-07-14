"use client";

import { useMemo, useState } from "react";
import { SearchInput } from "@/components/ui/search-input";
import { UserSummary } from "@/components/shared/user-summary";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Friend } from "@/lib/data/connections";

function isOnline(index: number) {
  return index % 2 === 1;
}

export function FriendsSearch({ friends }: { friends: Friend[] }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const filteredFriends = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return friends;
    return friends.filter(({ profile }) => profile.name.toLowerCase().includes(query));
  }, [friends, debouncedSearch]);

  return (
    <>
      <SearchInput
        containerClassName="mb-4"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search friends"
        aria-label="Search friends"
      />
      {filteredFriends.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {friends.length === 0
            ? "You're not connected with anyone yet. Send a request from Suggested People to get started."
            : "No friends match your search."}
        </p>
      ) : (
        <div className="space-y-3">
          {filteredFriends.map(({ connectionId, profile }, i) => (
            <UserSummary
              key={connectionId}
              profile={profile}
              indicator={
                isOnline(i) ? (
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card bg-green-500" />
                ) : null
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
