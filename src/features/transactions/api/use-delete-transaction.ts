import { toast } from "sonner";
import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";

type ResponseType = InferResponseType<typeof client.api.transactions[":id"]["$delete"]>;
type RequestType = InferRequestType<typeof client.api.transactions[":id"]["$delete"]>["param"];

export const useDeleteTransaction = ( id: number ) => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async () => {
      const response = await client.api.transactions[":id"]["$delete"]({
        param: { id: String(id) }
      });
      return await response.json();
    },
    onSuccess: (data) => {
      if ('success' in data) {
        queryClient.invalidateQueries({ queryKey: ["transaction", { id: data.id } ] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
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
