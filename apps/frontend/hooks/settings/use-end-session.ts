"use client";

import type { SessionInfoDto } from "@kept/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { endSession } from "@/lib/api/auth/auth.api";
import { authKeys } from "@/lib/api/auth/auth.keys";

/** Optimistic: the session leaves the list at once and comes back if the server refuses. */
export function useEndSession() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => endSession(client, sessionId),
    onMutate: async (sessionId) => {
      await queryClient.cancelQueries({ queryKey: authKeys.sessions() });
      const previous = queryClient.getQueryData<SessionInfoDto[]>(authKeys.sessions());
      queryClient.setQueryData<SessionInfoDto[]>(authKeys.sessions(), (sessions) =>
        sessions?.filter((session) => session.id !== sessionId),
      );
      return { previous };
    },
    onError: (_error, _sessionId, context) => {
      queryClient.setQueryData(authKeys.sessions(), context?.previous);
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: authKeys.sessions() }),
  });
}
