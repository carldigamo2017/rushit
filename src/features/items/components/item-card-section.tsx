"use client";

import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";

import { useGetItems } from "../api/use-get-items";
import { ItemCard, ItemCardSkeleton } from "./item-card";

interface ItemCardsSectionProps {
  storeSlug: string;
}

export const ItemCardsSection = ({
  storeSlug,
}: ItemCardsSectionProps) => {
  const { isMobile, state } = useSidebar();
  const itemsQuery = useGetItems(storeSlug);
  const isPending = itemsQuery.isPending;
  const items = itemsQuery.data;

  if (isPending) {
    return (
      <div className={cn(
        "w-full gap-4 grid",
        isMobile && "grid-cols-2 justify-items-center-safe",
        (state === "expanded")
          ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
          : "sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7",
      )}>
        <ItemCardSkeleton />;
        <ItemCardSkeleton />;
      </div>
    )
  }

  if (!items) return null;

  return (
    <div className={cn(
      "w-full gap-4 grid",
      isMobile && "grid-cols-2 justify-items-center-safe",
      (state === "expanded")
        ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
        : "sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7",
    )}>
      {items.map((item) => (
        <ItemCard
          key={item.id}
          id={item.id}
          storeSlug={storeSlug}
          image={item.image || "/default_image.jpg"}
          name={item.name}
          price={item.price}
        />
      ))}
  </div>
  );
};
