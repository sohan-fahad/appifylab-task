"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSendConnectionRequest } from "@/hooks/use-connections";
import type { ConnectionState } from "@/lib/types";

type ButtonStyleProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size">;

export function ConnectButton({
  userId,
  connectionState = "none",
  idleLabel = "Connect",
  variant = "secondary",
  size = "sm",
  className,
}: ButtonStyleProps & {
  userId: string;
  connectionState?: ConnectionState;
  idleLabel?: string;
  className?: string;
}) {
  const [optimisticState, setOptimisticState] = useState<ConnectionState | null>(null);
  const sendRequest = useSendConnectionRequest();
  const state = optimisticState ?? connectionState;

  function handleClick() {
    setOptimisticState(state === "pending_received" ? "connected" : "pending_sent");
    sendRequest.mutate(userId, { onError: () => setOptimisticState(null) });
  }

  if (state === "connected" || state === "pending_sent") {
    return (
      <Button variant={variant} size={size} className={className} disabled>
        <Check /> {state === "connected" ? "Connected" : "Requested"}
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      disabled={sendRequest.isPending}
      onClick={handleClick}
    >
      {sendRequest.isPending ? (
        <Loader2 className="animate-spin" />
      ) : state === "pending_received" ? (
        "Accept"
      ) : (
        idleLabel
      )}
    </Button>
  );
}
