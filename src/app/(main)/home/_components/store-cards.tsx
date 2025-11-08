"use client"

import { redirect } from "next/navigation";
import { useGetStores } from "@/features/stores/api/use-get-stores";
import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";

import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import { HomeCard } from "@/components/custom/home-card";

import { CreateStoreCard } from "./create-store-card";

export const StoreCards = () => {
  const { isMobile, state } = useSidebar();

  const currentUserQuery = useGetCurrentUser();
  const storesQuery = useGetStores();
  const storesData = storesQuery.data || [];

  const isPending = currentUserQuery.isPending 
    || storesQuery.isPending;

  const role = currentUserQuery.data?.role ?? null;
  const canCreateStore =
    role === "STORE_OWNER" ||
    role === "ADMIN" ||
    role === "SUPER_ADMIN";

  const handleStoreRedirect = async ( slug: string ) => {
    setTimeout(async () => {
      redirect(`/stores/${slug}`)
    }, 0);
  }

  return (
    <div className={cn(
      "w-full gap-4 grid",
      isMobile && "flex flex-col items-center",
      (state !== "expanded")
        ? "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        : "md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
    )}>
      { canCreateStore &&
        <CreateStoreCard
          title={"Do you want to become a rider?"}
          image={"/create-store.jpg"}
          isPending={isPending}
        />
      }
      
      {storesData.map((storeData) => (
        <HomeCard
          key={storeData.id}
          title={storeData.name}
          image={storeData.image || "/default_image.jpg"}
          actionLabel="Visit Store!"
          onAction={() => handleStoreRedirect(storeData.slug)}
          isPending={isPending}
        />
      ))}
    </div>
  )
}