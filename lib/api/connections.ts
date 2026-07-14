import { apiFetch } from "./client";
import type { IncomingRequest } from "@/lib/types";

export function fetchIncomingRequests() {
  return apiFetch<{ items: IncomingRequest[] }>("/api/connections");
}

export function sendConnectionRequestApi(recipientId: string) {
  return apiFetch<{ connection: { id: string } | null }>("/api/connections", {
    method: "POST",
    body: JSON.stringify({ recipientId }),
  });
}

export function respondToConnectionRequestApi(
  connectionId: string,
  action: "accept" | "decline"
) {
  return apiFetch<{ connection: { id: string } }>(`/api/connections/${connectionId}`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  });
}
