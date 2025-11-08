"use client"

import {
  Row,
  Table
} from "@tanstack/react-table";
import { Trash, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/use-confirm";

interface DataTableBulkDeleteProps<TData> {
  table: Table<TData>
  onDelete: (rows: Row<TData>[]) => void;
  isPending?: boolean
  selectedCount?: number;
}

export function DataTableBulkDelete<TData>({
  table,
  isPending,
  onDelete,
  selectedCount,
}: DataTableBulkDeleteProps<TData>) {
  const [ConfirmDialog, confirm] = useConfirm(
    "Are you sure?",
    "You are about to perform a bulk delete."
  );

  return (
    <>
      <ConfirmDialog />
      <Button
        disabled={isPending}
        size="sm"
        variant="destructive"
        className="ml-auto h-8 hover:scale-105"
        onClick={ async () => {
          const ok = await confirm();

          if (ok) {
            onDelete(table.getFilteredSelectedRowModel().rows)
            table.resetRowSelection();
          }
        }}
      >
        {isPending &&
          <Loader2 className="h-4 w-4 text-slate-300 animate-spin" />
        }
        <Trash/>
        <span className="hidden lg:flex">Delete</span>
        {selectedCount}
      </Button>
    </>
  )
}
