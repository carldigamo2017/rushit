import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner"

import { client } from "@/lib/hono";
import { ErrorHandler } from "@/lib/error-handler";

type ResponseType = InferResponseType<typeof client.api.roleChangeRequest["bulk-delete"]["$post"]>;
type RequestType = InferRequestType<typeof client.api.roleChangeRequest["bulk-delete"]["$post"]>["json"];

export const useBulkDeleteRoleChangeRequests = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.roleChangeRequest["bulk-delete"]["$post"]({ json });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: (data) => {
      if ('success' in data) {
        queryClient.invalidateQueries({ queryKey: ["roleChangeRequests"] });
        toast.success(data.success, { richColors: true });
      } else if ('error' in data) {
        toast.error(data.error, { richColors: true });
      }
    },
    onError: (error) => {
      toast.error(error.message, {richColors: true});
    },
  })

  return mutation;
}
