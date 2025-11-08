import Image from "next/image";
import { redirect } from "next/navigation";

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
  image?: string;
  isPending?: boolean;
}

export const CreateStoreCard = ({
  title,
  image,
  isPending = false,
}: HomeCardsProps) => {
  if (isPending) {
    return <CreateStoreCardSkeleton />;
  }

  if (!title) return null;

  const onAction = async () => {
    redirect("/stores/create-store");
  }

  return (
    <Card className="w-full max-w-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row justify-center items-center gap-2">
        <CardTitle className="text-2xl font-semibold">
          Create A Store
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="flex justify-center">
          {image && (
            <Image
              src={image}
              alt="Image"
              width={300}
              height={150}
              style={{
                width: `${300}px`,
                height: `${150}px`,
                objectFit: `cover`,
              }}
              className="rounded"
              unoptimized={false}
            />
          )}
        </CardDescription>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full flex justify-center text-xl font-bold"
          onClick={onAction}
          variant={"default"}
        >
          Create Now!!
        </Button>
      </CardFooter>
    </Card>
  );
};

// Skeleton Loader (Shown when isPending = true)
const CreateStoreCardSkeleton = () => {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="flex flex-row justify-center items-center gap-2">
        <Skeleton className="h-8 w-40 rounded" />
      </CardHeader>

      <CardContent>
        <div className="flex justify-center">
          <Skeleton className="w-[300px] h-[150px] rounded" />
        </div>
      </CardContent>

      <CardFooter>
        <Skeleton className="h-12 w-full rounded-md" />
      </CardFooter>
    </Card>
  );
};