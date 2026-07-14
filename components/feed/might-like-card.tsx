"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserSummary } from "@/components/shared/user-summary";
import { ConnectButton } from "@/components/shared/connect-button";
import type { Profile } from "@/lib/types";

export function MightLikeCard({ person }: { person: Profile }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <Card className="gap-0 py-6">
      <CardContent className="px-6">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-base font-semibold">You Might Like</h4>
        </div>
        <div className="border-t pt-4">
          <UserSummary profile={person} className="mb-4" />
          <div className="flex gap-2">
            <Button onClick={() => setDismissed(true)} className="flex-1" variant="outline">
              Ignore
            </Button>
            <ConnectButton
              userId={person.id}
              idleLabel="Follow"
              variant="default"
              size="default"
              className="flex-1"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
