"use client";

import { useRouter } from "next/navigation";
import { Check, Loader2, Users, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIncomingRequests, useRespondToConnectionRequest } from "@/hooks/use-connections";
import { initials, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { IncomingRequest } from "@/lib/types";

export function FriendRequestsMenu({
  initialRequests,
  triggerClassName,
  iconClassName,
  badgeClassName,
}: {
  initialRequests: IncomingRequest[];
  triggerClassName?: string;
  iconClassName?: string;
  badgeClassName?: string;
}) {
  const router = useRouter();
  const { data: requests } = useIncomingRequests(initialRequests);
  const respond = useRespondToConnectionRequest();

  function handleRespond(connectionId: string, action: "accept" | "decline") {
    respond.mutate(
      { connectionId, action },
      {
        onSuccess: () => {
          if (action === "accept") router.refresh();
        },
      }
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("relative", triggerClassName)} title="Friend requests">
        <Users className={iconClassName} />
        {requests.length > 0 && (
          <Badge className={cn("justify-center rounded-full px-1 text-xs", badgeClassName)}>
            {requests.length}
          </Badge>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="border-b px-4 py-3">
          <p className="text-sm font-semibold">Friend Requests</p>
        </div>
        <div className="max-h-96 overflow-y-auto p-1">
          {requests.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No pending requests.
            </p>
          )}
          {requests.map((request) => {
            const isBusy = respond.isPending && respond.variables?.connectionId === request.id;
            return (
              <div
                key={request.id}
                className="flex items-start gap-2.5 rounded-md px-3 py-2 hover:bg-accent"
              >
                <Avatar className="size-9 shrink-0">
                  <AvatarImage
                    src={request.requester.image ?? undefined}
                    alt={request.requester.name}
                  />
                  <AvatarFallback>{initials(request.requester.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm leading-snug">
                    <span className="font-semibold">{request.requester.name}</span> wants to
                    connect.
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {formatRelativeTime(request.createdAt)}
                  </span>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRespond(request.id, "accept")}
                      className="flex flex-1 items-center justify-center gap-1 rounded-md bg-primary py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-60"
                    >
                      {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRespond(request.id, "decline")}
                      className="flex flex-1 items-center justify-center gap-1 rounded-md border py-1.5 text-xs font-medium text-foreground/70 disabled:opacity-60"
                    >
                      <X className="size-3.5" />
                      Decline
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
