"use client";

import { Card, CardContent } from "@/components/ui/card";
import { UserSummary } from "@/components/shared/user-summary";
import { ConnectButton } from "@/components/shared/connect-button";
import type { Profile } from "@/lib/types";

export function SuggestedPeopleCard({ people }: { people: Profile[] }) {
  if (people.length === 0) return null;

  return (
    <Card className="gap-0 py-6">
      <CardContent className="px-6">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-base font-semibold">Suggested People</h4>
        </div>
        <div className="space-y-4">
          {people.map((person) => (
            <div key={person.id} className="flex items-center justify-between gap-2">
              <UserSummary profile={person} />
              <ConnectButton
                userId={person.id}
                variant="link"
                className="h-auto shrink-0 px-0 text-xs"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
