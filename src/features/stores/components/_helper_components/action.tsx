"use client";

import {
  Eye,
  Trash,
  MoreHorizontal
} from "lucide-react";
import { useState } from "react";
import { redirect } from "next/navigation";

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

import { useGetStore } from "../../api/use-get-store";
import { StoreForm } from "../../components/store-form";
import { useDeleteStore } from "../../api/use-delete-store";

type Props = {
  id: number;
}

export const Actions = ({
  id,
}: Props) => {
  const [DeleteConfirmDialog, deleteConfirm] = useConfirm(
    "Are you sure?",
    "You are about to delete this store."
  );

  const [open, setOpen] = useState(false);
  const deleteMutation = useDeleteStore(id);

  const storeQuery = useGetStore(id);
  const isPending =
    storeQuery.isLoading ||
    deleteMutation.isPending;
  const storeData = storeQuery.data;

  const handleDelete = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      const ok = await deleteConfirm();

      if (ok) {
        deleteMutation.mutate({ id: String(id) });
      }
    }, 0);
  }

  const handleViewOnly = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    redirect(`/stores/${storeData?.slug}/information`)
  }

  return (
    <>
      <DeleteConfirmDialog />
      <FormModal
        title={"UserViewProfile"}
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <StoreForm 
          id={id}
          // role={roleChangeRequestData?.role}
          // description={roleChangeRequestData?.role}
          readonly={true}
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
            <Eye className="size-4 mr-2 text-success" />
            View
          </DropdownMenuItem>

          {/* Delete */}
          <DropdownMenuSeparator/>
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleDelete}
          >
            <Trash className="size-4 mr-2 text-destructive" />
            Delete
          </DropdownMenuItem>
 
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}