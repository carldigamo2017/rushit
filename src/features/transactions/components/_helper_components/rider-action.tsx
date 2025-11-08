"use client";

import {
  Ban,
  Eye,
  Angry,
  ThumbsUp,
  MoreHorizontal
} from "lucide-react";
import { useState } from "react";

import { TransactionItemsForm } from "@/features/transactionsItems/components/transaction-items-form";

import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/use-confirm";
import { FormModal } from "@/components/custom/form-modal";

import { useGetTransaction } from "../../api/use-get-transaction";
import { useDeleteTransaction } from "../../api/use-delete-transaction";
import { useUpdateTransactionDeliveryStatus } from "../../api/use-update-transaction-delivery-status";

type Props = {
  id: number;
}

export const RiderActions = ({
  id,
}: Props) => {
  const [DeleteConfirmDialog, deleteConfirm] = useConfirm(
    "Are you sure?",
    "You are about to delete this store."
  );

  const [open, setOpen] = useState(false);
  const deleteMutation = useDeleteTransaction(id);
  const editMutation = useUpdateTransactionDeliveryStatus();

  const isPending = deleteMutation.isPending;

  const handleViewOnly = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      setOpen(true);
    }, 0);
  }

  const handleApprove = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      editMutation.mutate({
        id,
        deliveryStatus: "COMPLETED",
      });
    }, 0);
  }

  const handleCancel = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      editMutation.mutate({
        id,
        deliveryStatus: "CANCELED",
      });
    }, 0);
  }

  const handleNoShow = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      editMutation.mutate({
        id,
        deliveryStatus: "NO_SHOW",
      });
    }, 0);
  }

  return (
    <>
      <DeleteConfirmDialog />
      <FormModal
        title={"UserViewProfile"}
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <TransactionItemsForm 
          transactionId={id}
          onClose={() => setOpen(false)}
        />
      </FormModal>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="size-8 p-0">
            <MoreHorizontal className="size-4"/>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {/* View */}
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleViewOnly}
          >
            <Eye className="size-4 mr-2 text-warning" />
            View
          </DropdownMenuItem>

          {/* Preparation Complete */}
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleApprove}
          >
            <ThumbsUp className="size-4 mr-2 text-success" />
            Completed
          </DropdownMenuItem>

          {/* Cancel */}
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleCancel}
          >
            <Ban className="size-4 mr-2 text-destructive" />
            Cancel
          </DropdownMenuItem>

          {/* NO_SHOW */}
          <DropdownMenuSeparator/>
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleNoShow}
          >
            <Angry className="size-4 mr-2 text-destructive" />
            No Show
          </DropdownMenuItem>
 
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}