"use client"

import { useCreateTransaction } from "@/features/transactions/api/use-create-transaction";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/amount";
import { Button } from "@/components/ui/button";

import { useGetCartItems } from "../api/use-get-cart-items";
import { CartItem } from "../components/cart-item";

interface CartFormProps {
  onClose?: () => void;
}

export function CartForm({
  onClose,
}: CartFormProps) {
  const cartItemQuery = useGetCartItems();
  const cartItemsData = cartItemQuery.data ?? [];

  const createTransactionMutation = useCreateTransaction();

  // const isPending = cartItemQuery.isPending;
  // Compute total
  const totalPrice = cartItemsData.reduce((acc, item) => {
    const price = item.price ?? 0;
    return acc + price * item.quantity;
  }, 0);

  const handleCheckout = async () => {
    createTransactionMutation.mutate({
      userId: cartItemsData[0].userId,
      storeId: cartItemsData[0].storeId!,
      totalAmount: totalPrice,
    })
    if (onClose)
      onClose();
  }

  return (
    <Card className="w-full min-w-sm max-w-2xl min-h-1/2 mx-auto shadow-2xl border rounded-2xl">
      <CardHeader>
        <CardTitle>My Cart</CardTitle>
      </CardHeader>
      <CardContent>
        {cartItemsData.map((item) => (
          <CartItem
            key={item.id}
            id={item.id}
            image={item.image || "/default_image.jpg"}
            name={item.name || ""}
            price={item.price || 0}
            quantity={item.quantity}
          />
        ))}
      </CardContent>
      <CardFooter className="flex flex-col w-full space-y-3">
        {/* Display total */}
        <div className="flex justify-between w-full text-lg font-semibold">
          <span>Total:</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>

        <Button disabled={cartItemsData.length === 0} className="w-full" onClick={handleCheckout}>
          Checkout
        </Button>
      </CardFooter>
    </Card>
  )
}