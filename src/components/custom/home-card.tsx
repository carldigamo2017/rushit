import Image from "next/image";


import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface HomeCardsProps {
  title: string;
  description?: string;
  image?: string;
  actionLabel?: string;
  onAction?: () => void;
  isPending?: boolean;
}

export const HomeCard = ({
  title,
  description,
  image,
  actionLabel = "Learn more",
  onAction,
  isPending = false,
}: HomeCardsProps) => {
  if (isPending) {
    return <HomeCardSkeleton />;
  }

  if (!title) return null;

  return (
    <Card className="w-full max-w-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row justify-center items-center gap-2">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="flex justify-center">
          {image && (
            <Image
              src={image}
              alt="Image"
              width={150}
              height={150}
              style={{
                width: `${150}px`,
                height: `${150}px`,
                objectFit: `fill`,
              }}
              className="rounded"
              unoptimized={false}
            />
          )}
          {description && (
            <CardContent>
              <CardDescription>{description}</CardDescription>
            </CardContent>
          )}
        </CardDescription>
      </CardContent>
      {actionLabel && (
        <CardFooter>
          <Button
            className="w-full flex justify-center"
            onClick={onAction}
            variant={"default"}
          >
            {actionLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};

// Skeleton Loader (Shown when isPending = true)
const HomeCardSkeleton = () => {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="flex flex-row justify-center items-center gap-2">
        <Skeleton className="h-6 w-32 rounded" />
      </CardHeader>

      <CardContent>
        <div className="flex flex-col items-center gap-3">
          {/* Image placeholder */}
          <Skeleton className="w-[150px] h-[150px] rounded" />

          {/* Description placeholder */}
          <Skeleton className="h-4 w-3/4 rounded" />
          <Skeleton className="h-4 w-2/3 rounded" />
        </div>
      </CardContent>

      <CardFooter>
        {/* Button placeholder */}
        <Skeleton className="h-10 w-full rounded-md" />
      </CardFooter>
    </Card>
  );
};