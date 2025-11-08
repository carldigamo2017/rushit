import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";

export const useGetItem = (id?: number, storeSlug?: string) => {
  // this query will be enable only if we have an id.
  const query = useQuery({
    enabled: !!id && !!storeSlug,
    queryKey: ["item", { id, storeSlug }],
    queryFn: async () => {
      if (!id || !storeSlug) {
        throw new Error("Missing id or storeSlug");
      }

      const response = await client.api.items[":storeSlug"][":id"].$get({
        param: {
          storeSlug,
          id: String(id),
        },
      });
      
      // no need to try-catch because
      // this is not like axios where if error occurs, it will go to catch.
      if (!response.ok) {
        throw new Error("Failed to fetch the items.");
      }

      const { data } = await response.json();
      return data;
    }
  })

  return query;
};