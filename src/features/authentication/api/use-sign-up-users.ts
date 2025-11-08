import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ErrorHandler } from "@/lib/error-handler";
import { client } from "@/lib/hono";

type ResponseType = InferResponseType<typeof client.api.authentication["sign-up"]["$post"]>;
type RequestType = InferRequestType<typeof client.api.authentication["sign-up"]["$post"]>["json"];

/**
 * @brief React Query mutation hook for signing up a new user.
 *
 * @returns A mutation object that can be used to trigger a user registration request.
 *
 * @details
 * This hook performs the following:
 * - Sends a POST request to the `/api/authentication/sign-up` endpoint using the Hono client.
 * - Accepts a request payload with the following fields:
 *    - `name` (string): Required. User's full name.
 *    - `email` (string): Required. Must be a valid email address.
 *    - `password` (string): Required. Must be between 8 and 32 characters.
 *    - `confirmPassword` (string): Required. Must match the `password` field.
 * - On success:
 *    - Displays a success toast notification.
 *    - Invalidates the "users" query cache to refresh user data.
 * - On failure:
 *    - Throws a processed error using the `ErrorHandler`.
 *    - Displays an error toast notification.
 *
 * @typeParam ResponseType - The expected response structure from the API after a successful sign-up.
 * @typeParam RequestType - The required input structure for sign-up, matching the `SignUpSchema`.
 */
export const useSignUpUsers = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.authentication["sign-up"]["$post"]({ json });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: () => {
      toast.success("User added successfully", {richColors: true});
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      toast.error(error.message, {richColors: true});
    },
  })

  return mutation;
}
