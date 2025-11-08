import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";

export const useGetRoleChangeRequests = () => {
  // this query will be enable only if we have an id.
  const query = useQuery({
    queryKey: ["roleChangeRequests"],
    queryFn: async () => {
      const response = await client.api.roleChangeRequest.$get();

      // no need to try-catch because
      // this is not like axios where if error occurs, it will go to catch.
      if (!response.ok) {
        throw new Error("Failed to fetch the role change requests");
      }

      const { data } = await response.json();
      return data;
    }
  })

  return query;
};