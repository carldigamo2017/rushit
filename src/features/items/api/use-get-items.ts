import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";

export const useGetItems = (storeSlug: string) => {
  // this query will be enable only if we have an id.
  const query = useQuery({
    enabled: !!storeSlug,
    queryKey: ["items"],
    queryFn: async () => {
      if (!storeSlug) {
        throw new Error("Missing storeSlug");
      }
      const response = await client.api.items[":storeSlug"].$get({
        param: { storeSlug },
      });

      // no need to try-catch because
      // this is not like axios where if error occurs, it will go to catch.
      if (!response.ok) {
        throw new Error("Failed to fetch the stores");
      }

      const { data } = await response.json();
      return data;
    }
  })

  return query;
};