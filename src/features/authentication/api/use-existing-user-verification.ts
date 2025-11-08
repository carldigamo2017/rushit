import { InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ErrorHandler } from "@/lib/error-handler";
import { client } from "@/lib/hono";

type ResponseType = InferResponseType<typeof client.api.authentication["new-user-verification"][":token"]["$patch"]>;

/**
 * @brief React Query mutation hook for verifying a newly registered user.
 *
 * @returns A mutation object that can be used to trigger user verification.
 *
 * @details
 * This hook performs the following:
 * - Sends a PATCH request to the `/api/authentication/new-user-verification/:token` endpoint using the Hono client.
 * - Accepts a `token` (string) as input, which represents the user's verification token.
 * - On success:
 *    - If the response contains a `success` field, displays a success toast notification.
 *    - If the response contains an `error` field, displays an error toast notification.
 * - On failure:
 *    - Throws a processed error using the `ErrorHandler`.
 *    - Displays an error toast notification.
 *
 * @typeParam ResponseType - The expected structure of the API response after a successful verification.
 */
export const useExistingUserVerification = () => {
  const queryClient = useQueryClient();
  const mutation = useMutation<ResponseType, Error, string>({
    mutationFn: async (token) => {
      const response = await client.api.authentication["existing-user-verification"][":token"]["$patch"]({
        param: { token }
      });

      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: (data) => {
      if ('success' in data) {
        toast.success(data.success, { richColors: true });
        queryClient.invalidateQueries({ queryKey: ["users"] });
      } else if ('error' in data) {
        toast.error(data.error, { richColors: true });
      }
    },
    onError: (error) => {
      toast.error(error.message, { richColors: true });
    },
  });

  return mutation;
};
