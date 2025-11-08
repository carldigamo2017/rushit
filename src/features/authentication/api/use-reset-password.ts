import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ErrorHandler } from "@/lib/error-handler";
import { client } from "@/lib/hono";

type ResponseType = InferResponseType<typeof client.api.authentication["reset-password"]["$patch"]>;
type RequestType = InferRequestType<typeof client.api.authentication["reset-password"]["$patch"]>["json"];

export const useResetPassword = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.authentication["reset-password"]["$patch"]({ json });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: () => {
      toast.success("Confirmation email sent!", {richColors: true});
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      toast.error(error.message, {richColors: true});
    },
  })

  return mutation;
}
