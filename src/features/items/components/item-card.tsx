"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ItemCardsProps {
  id: number;
  storeSlug: string;
  name: string;
  image: string;
  price: number;
  isPending?: boolean;
}

export const ItemCard = ({
  id,
  name,
  storeSlug,
  image,
  price,
  isPending = false,
}: ItemCardsProps) => {
  const router = useRouter();
  if (isPending) {
    return <ItemCardSkeleton />;
  }

  if (!name) return null;

  const onAction = () => {
    router.push(`/stores/${storeSlug}/${id}`);
  }

  return (
    <Card
      className="w-full max-w-[210px] hover:shadow-lg transition-shadow hover:scale-105"
      onClick={onAction}
    >
      <CardContent>
        <CardDescription className="flex flex-row justify-center">
          <Image
            src={image}
            alt="Image"
            width={200}
            height={200}
            style={{
              width: `${200}px`,
              height: `${200}px`,
              objectFit: `fill`,
            }}
            className="rounded"
            unoptimized={false}
          />
        </CardDescription>
        <div className="w-full space-y-1">
          <CardDescription className="text-md font-semibold text-foreground">
            {name}
          </CardDescription>
          <CardDescription className="text-base font-medium text-green-600">
            ₱{price.toLocaleString()}
          </CardDescription>
        </div>
      </CardContent>
    </Card>
  );
};

// Skeleton Loader (Shown when isPending = true)
export const ItemCardSkeleton = () => {
  return (
    <Card className="w-full max-w-[210px]">
      <CardContent className="flex flex-col items-center gap-2 pt-4">
        {/* Image placeholder */}
        <Skeleton className="w-[200px] h-[200px] rounded-md" />

        {/* Name placeholder */}
        <Skeleton className="h-4 w-40 rounded" />

        {/* Price placeholder */}
        <Skeleton className="h-4 w-[100px] rounded" />
      </CardContent>
    </Card>
  );
};