import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ErrorHandler } from "@/lib/error-handler";
import { client } from "@/lib/hono";

type ResponseType = InferResponseType<typeof client.api.roleChangeRequest["newRoleChangeRequest"]["$post"]>;
type RequestType = InferRequestType<typeof client.api.roleChangeRequest["newRoleChangeRequest"]["$post"]>["json"];

export const useNewRoleChangeRequest = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.roleChangeRequest["newRoleChangeRequest"]["$post"]({ json });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: (data) => {
      if ('success' in data) {
        toast.success(data.success, { richColors: true });
      } else if ('error' in data) {
        toast.error(data.error, { richColors: true });
      }
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["roleChangeRequests"] });
    },
    onError: (error) => {
      toast.error(error.message, {richColors: true});
    },
  })

  return mutation;
}
