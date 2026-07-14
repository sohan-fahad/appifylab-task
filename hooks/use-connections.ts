import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchIncomingRequests,
  respondToConnectionRequestApi,
  sendConnectionRequestApi,
} from "@/lib/api/connections";
import { userSearchQueryKey } from "@/hooks/use-user-search";
import type { IncomingRequest } from "@/lib/types";

export const incomingRequestsQueryKey = ["connections", "incoming"] as const;

export function useIncomingRequests(initialData: IncomingRequest[]) {
  return useQuery({
    queryKey: incomingRequestsQueryKey,
    queryFn: async () => (await fetchIncomingRequests()).items,
    initialData,
  });
}

export function useSendConnectionRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipientId: string) => sendConnectionRequestApi(recipientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userSearchQueryKey });
      queryClient.invalidateQueries({ queryKey: incomingRequestsQueryKey });
    },
  });
}

export function useRespondToConnectionRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      connectionId,
      action,
    }: {
      connectionId: string;
      action: "accept" | "decline";
    }) => respondToConnectionRequestApi(connectionId, action),
    onSuccess: (_data, variables) => {
      queryClient.setQueryData<IncomingRequest[]>(incomingRequestsQueryKey, (old) =>
        old?.filter((request) => request.id !== variables.connectionId)
      );
      queryClient.invalidateQueries({ queryKey: userSearchQueryKey });
    },
  });
}
