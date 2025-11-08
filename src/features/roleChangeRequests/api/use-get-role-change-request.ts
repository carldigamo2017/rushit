import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";

export const useGetRoleChangeRequest = (id?: number) => {
  // this query will be enable only if we have an id.
  const query = useQuery({
    enabled: !!id,
    queryKey: ["roleChangeRequest", {id}],
    queryFn: async () => {
      const response = await client.api.roleChangeRequest[":id"].$get({
        param: { id: String(id) },
      });
      
      // no need to try-catch because
      // this is not like axios where if error occurs, it will go to catch.
      if (!response.ok) {
        throw new Error("Failed to fetch the role change request");
      }

      const { data } = await response.json();
      return data;
    }
  })

  return query;
};