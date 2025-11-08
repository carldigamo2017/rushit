"use client"

import {
  User as UserIcon
} from "lucide-react";
import { InferResponseType } from "hono";
import { ColumnDef } from "@tanstack/react-table";

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { client } from "@/lib/hono";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTableColumnHeader } from "@/components/custom/data-table-column-header"

import { Actions } from "./action";

// to expect only get the success format, add "200" to the typeof client.api.categories.$get.
// to only get the first element of the data, add "["data"][0]"
export type ResponseType = InferResponseType<typeof client.api.stores.$get, 200>["data"][0];

export function StoreColumns(): ColumnDef<ResponseType>[] {
  const columns: ColumnDef<ResponseType>[] = [];

  columns.push({
    id: "select",
    meta: {
      headerClass: "w-[40px] min-w-[40px] max-w-[40px]",
      cellClass: "w-[40px] min-w-[40px] max-w-[40px]",
    },
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  });

  columns.push(
    {
      accessorKey: "name",
      // meta: {
      //   headerClass: "min-w-[100px]",
      //   cellClass: "min-w-[100px]",
      // },
      enableHiding: false,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column} 
          title="Store Name"
          className="ml-2"
        />
      ),
      cell: ({ row }) => (
        <div className="flex items-center w-full ml-2">
          <Avatar className="hover:border-2 lg h-[30px] w-[30px]">
            <AvatarImage src={row?.original.image || ""} />
            <AvatarFallback className="bg-background">
              <UserIcon className="text-primary" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="ps-2 font-semibold">
              {row?.original.name}
            </span>
          </div>
        </div>
      ),
    },

    {
      accessorKey: "slug",
      // meta: {
      //   headerClass: "w-[100px]",
      //   cellClass: "w-[100px]",
      // },
      enableHiding: false,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Slug"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center">
            <span className="text-xs px-2 py-1 font-semibold">
              {row?.original.slug}
            </span>
          </div>
        );
      },
    },

    {
      accessorKey: "storeOwnerName",
      // meta: {
      //   headerClass: "min-w-[150px]",
      //   cellClass: "min-w-[150px]",
      // },
      enableHiding: true,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column} 
          title="Store Owner"
          className="ml-2"
        />
      ),
      cell: ({ row }) => (
        <div className="flex items-center w-full ml-2">
          <Avatar className="hover:border-2 lg h-[30px] w-[30px]">
            <AvatarImage src={row?.original.storeOwnerImage || ""} />
            <AvatarFallback className="bg-background">
              <UserIcon className="text-primary" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="ps-2 font-semibold">
              {row?.original.storeOwnerName}
            </span>
            <span className="ps-2 pt-0 text-muted-foreground text-xs italic">
              {row?.original.storeOwnerEmail}
            </span>
          </div>
        </div>
      ),
    },

    {
      id: "actions",
      meta: {
        headerClass: "w-[100px] text-center",
        cellClass: "w-[100px] text-center",
      },
      enableSorting: false,
      enableHiding: false,
      header: () => (
        <div className="text-center w-full">Actions</div>
      ),
      cell: ({ row }) =>
        <Actions
          id={row.original.id}
        />
    },
  )
  return columns;
}

