import { useQuery } from "@tanstack/react-query";

import  { client } from "@/lib/hono";

export const useGetCurrentUser = () => {
  const query = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await client.api.authentication.current.$get();
      
      // no need to try-catch because
      // this is not like axios where if error occurs, it will go to catch.
      if (!response.ok) {
        throw new Error("Failed to fetch the current user");
      }

      const { user } = await response.json();
      return user;
    }
  })

  return query;
};