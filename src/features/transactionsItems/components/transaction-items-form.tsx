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
import { CartItem } from "@/features/carts/components/cart-item";

import { useGetTransactionItems } from "../api/use-get-transactions-items";

interface CartFormProps {
  transactionId: number;
  onClose?: () => void;
}

export function TransactionItemsForm({
  transactionId,
  onClose,
}: CartFormProps) {
  const transactionFormsQuery = useGetTransactionItems();
  const transactionFormsQueryData = transactionFormsQuery.data ?? [];

  // Filter items that belong to the current transaction
  const filteredItems = transactionFormsQueryData.filter(
    (item) => item.transactionId === transactionId
  );

  const totalPrice = filteredItems.reduce((acc, item) => {
    const price = item.priceAtPurchase ?? 0;
    return acc + price * item.quantity;
  }, 0);

  return (
    <Card className="w-full min-w-sm max-w-2xl min-h-1/2 mx-auto shadow-2xl border rounded-2xl">
      <CardHeader>
        <CardTitle>Purchased Items</CardTitle>
      </CardHeader>
      <CardContent>
        {filteredItems.map((item) => (
          <CartItem
            key={item.id}
            id={item.id}
            image={item.itemImage || "/default_image.jpg"}
            name={item.itemName || ""}
            price={item.priceAtPurchase}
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
      </CardFooter>
    </Card>
  )
}