"use client"

import {
  Edit,
  ShoppingCart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useAddCartItem } from "@/features/carts/api/use-add-cart-item";
import { useGetCurrentUser} from "@/features/authentication/api/use-get-current-user";
import { SingleImageUploaderWithPreview } from "@/features/fileManager/components/single-image-uploader-with-preview";

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { formatPrice } from "@/lib/amount";
import { useGetItem } from "../api/use-get-item";

interface StoreFormProps {
  id?: number;
  storeSlug: string;
}

export function ItemDetailSection({
  id,
  storeSlug,
}: StoreFormProps) {
  const router = useRouter();  // TODO: for edit implementation.
  const itemQuery = useGetItem(id,storeSlug);
  const [orderQuantity, setOrderQuantity] = useState(1);

  const itemData = itemQuery.data;
  const isReadOnly = true; // TODO: for edit implementation.

  const currentUserQuery = useGetCurrentUser();
  const currentUserData = currentUserQuery.data;
  const addCartItemMutation = useAddCartItem();

  const isPending = itemQuery.isPending
    || currentUserQuery.isPending;

  const handleIncrease = () => setOrderQuantity((q) => q + 1);
  const handleDecrease = () => setOrderQuantity((q) => (q > 1 ? q - 1 : 1));
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers
    if (/^\d*$/.test(value)) {
      setOrderQuantity(value === "" ? 0 : parseInt(value, 10));
    }
  };

  const onAddToCart = () => {
    console.log("onAddToCart")
    if (itemData?.id) {
      addCartItemMutation.mutate(
        {
          userId: currentUserData.id,
          itemId: itemData.id,
          quantity: String(orderQuantity),
        },
      )
    }
  }

  const onEdit = () => {
    console.log("onEdit")
  }

  if (isPending) {
    return (
      <Card className="w-full max-w-[400px] lg:max-w-[800px] mx-auto shadow-2xl border rounded-2xl flex flex-col items-center justify-center p-4">
        <CardContent className="w-full flex flex-col lg:flex-row gap-4 items-center">
          {/* Image Skeleton */}
          <Skeleton className="w-[350px] h-[350px] rounded-md" />

          {/* Details Skeleton */}
          <div className="flex flex-col space-y-4 w-full px-2 py-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-1/2" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-2/3" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-1/3" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-10 w-1/2" />
            </div>
          </div>
        </CardContent>
        <CardFooter className="w-full flex flex-col items-center justify-center gap-2">
          <Skeleton className="h-10 w-full lg:w-1/2" />
          <Skeleton className="h-10 w-full lg:w-1/2" />
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-[400px] lg:max-w-[800px] max-h-full mx-auto shadow-2xl border rounded-2xl flex flex-col items-center justify-center">
      <CardContent className="w-full max-w-[360px] lg:max-w-[720px]">
        <div className="w-full flex flex-col lg:flex-row space-x-2">
          {/* Image Section */}
          <div className="w-full flex justify-center items-center">
            <SingleImageUploaderWithPreview
              category="itemPic"
              value={itemData?.image || "/default_image.jpg"}
              allowEditing={false}
              width={350}
              height={350}
              isRounded={false}
              objectFit="fill"
              maxFileSize={5}
            />
          </div>

          {/* Details Section */}
          <div className={cn("flex flex-col w-full space-y-4 px-2 py-4")}>
            {/* name */}
            <div className="flex flex-col">
              <div className="font-light text-sm">
                Name:
              </div>
              <div className="font-medium text-lg">
                {itemData?.name}
              </div>
            </div>

            {/* description */}
            { itemData?.description && (
              <div className="flex flex-col">
                <div className="font-light text-sm">
                  Description:
                </div>
                <div className="font-medium text-lg">
                  {itemData?.description}
                </div>
              </div>
            )}

            {/* Price. */}
            <div className="flex flex-col">
              <div className="font-light text-sm">
                Price:
              </div>
              <div className="font-medium text-lg">
                {formatPrice(itemData?.price)}
              </div>
            </div>            

            {/* Quantity Selector */}
            <div className="flex flex-col mt-2">
              <div className="font-light text-sm">Quantity:</div>
              <div className="flex items-center space-x-3 mt-1">
                <Button type="button" variant="outline" size="icon"
                  onClick={handleDecrease}
                >
                  –
                </Button>
                <input type="text" value={orderQuantity}
                  onChange={handleChange}
                  className="text-lg font-semibold text-center w-16 border rounded-md py-1 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button type="button" variant="outline" size="icon"
                  onClick={handleIncrease}
                >
                  +
                </Button>
              </div>
            </div>
            
          </div>
        </div>
      </CardContent>
      <CardFooter className="w-full max-w-[360px] lg:max-w-[720px] space-y-2 flex flex-col items-center justify-center">
        <Button hidden={isReadOnly} className="w-full lg:w-1/2 font-semibold" type="button" variant="outline" onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4"/>
          edit
        </Button>
        <Button className="w-full lg:w-1/2 font-semibold" type="submit" onClick={onAddToCart}>
          <ShoppingCart className="mr-2 h-4 w-4"/>
          Add To Cart
        </Button>
      </CardFooter>
    </Card>
  )
}