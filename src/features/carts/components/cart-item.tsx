"use client"

import Image from "next/image";
import { Trash2 } from "lucide-react";

import { formatPrice } from "@/lib/amount";
import { Button } from "@/components/ui/button";

import { useDeleteCartItem } from "../api/use-delete-cart-item";

interface CartItemProps {
  id: number;
  image: string;
  name: string;
  price: number;
  quantity: number;
}

export function CartItem({
  id,
  image,
  name,
  price,
  quantity,
}: CartItemProps) {
  const deleteMutation = useDeleteCartItem(id);

  const handleRemove = () => {
    setTimeout(async () => {
      deleteMutation.mutate({ id: String(id) });
    }, 0);
  };

  return (
    <div className="flex items-center justify-between border rounded-xl p-3 shadow-sm hover:bg-muted/50 transition">
      <div className="flex items-center space-x-3">
        <Image
          src={image}
          alt={name}
          width={60}
          height={60}
          style={{
            width: `${60}px`,
            height: `${60}px`,
            objectFit: `fill`,
          }}
          className="rounded-md object-cover border"
          unoptimized={false}
        />
        <div className="flex flex-col">
          <span className="font-medium text-sm lg:text-base">
            {name}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatPrice(price)} × {quantity}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <span className="font-semibold text-sm lg:text-base">
          {formatPrice(price * quantity)}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRemove}
        >
          <Trash2 className="w-4 h-4 text-red-500" />
        </Button>
      </div>
    </div>
 
  )
}