import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dataService, QueryKeys, MutationKeys } from 'librechat-data-provider';
import type { UseMutationResult, UseMutationOptions } from '@tanstack/react-query';
import type { TScoreMessageResponse, TMessage } from 'librechat-data-provider';

type ScoreMessageVariables = {
  conversationId: string;
  messageId: string;
};

export const useScoreMessageMutation = (
  _options?: UseMutationOptions<TScoreMessageResponse, Error, ScoreMessageVariables>,
): UseMutationResult<TScoreMessageResponse, Error, ScoreMessageVariables> => {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...options } = _options ?? {};

  return useMutation({
    mutationKey: [MutationKeys.scoreMessage],
    mutationFn: ({ conversationId, messageId }: ScoreMessageVariables) =>
      dataService.scoreMessage(conversationId, messageId),
    onSuccess: (data, vars, context) => {
      if (data.railScores == null) {
        onSuccess?.(data, vars, context);
        return;
      }

      queryClient.setQueryData<TMessage[]>(
        [QueryKeys.messages, vars.conversationId],
        (prev) => {
          if (!prev) {
            return prev;
          }
          return prev.map((msg) =>
            msg.messageId === vars.messageId ? { ...msg, railScores: data.railScores } : msg,
          );
        },
      );

      onSuccess?.(data, vars, context);
    },
    onError,
    ...options,
  });
};
