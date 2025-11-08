import { toast } from "sonner";
import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { ErrorHandler } from "@/lib/error-handler";

type ResponseType = InferResponseType<typeof client.api.transactions["update-delivery-status"]["$patch"]>;
type RequestType = InferRequestType<typeof client.api.transactions["update-delivery-status"]["$patch"]>["json"];

export const useUpdateTransactionDeliveryStatus = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.transactions["update-delivery-status"]["$patch"]({ json });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: (data)  => {
      if ('success' in data) {
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
        if ('id' in data) {
          queryClient.invalidateQueries({ queryKey: ["transaction", { id: data.id } ] });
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
