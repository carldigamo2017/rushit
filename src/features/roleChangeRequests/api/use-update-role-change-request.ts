import { toast } from "sonner";
import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { ErrorHandler } from "@/lib/error-handler";

type ResponseType = InferResponseType<typeof client.api.roleChangeRequest["update-role-change-request"]["$patch"]>;
type RequestType = InferRequestType<typeof client.api.roleChangeRequest["update-role-change-request"]["$patch"]>["json"];

export const useUpdateRoleChangeRequests = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.roleChangeRequest["update-role-change-request"]["$patch"]({ json });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: (data)  => {
      if ('success' in data) {
        queryClient.invalidateQueries({ queryKey: ["users"] });
        queryClient.invalidateQueries({ queryKey: ["roleChangeRequests"] });

        if ('id' in data) {
          queryClient.invalidateQueries({ queryKey: ["roleChangeRequest", { id: data.id } ] });
        }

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
