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
import { formatPrice } from "@/lib/amount";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTableColumnHeader } from "@/components/custom/data-table-column-header"

import { StoreActions } from "./store-action";

// to expect only get the success format, add "200" to the typeof client.api.categories.$get.
// to only get the first element of the data, add "["data"][0]"
export type ResponseType = InferResponseType<typeof client.api.transactions.$get, 200>["data"][0];

export function StoreTransactionsColumns(): ColumnDef<ResponseType>[] {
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
    // transaction id
    {
      accessorKey: "id",
      enableHiding: false,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="ID"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center">
            <span className="text-xs px-2 py-1 font-semibold">
              {row?.original.id}
            </span>
          </div>
        );
      },
    },

    // customerName
    {
      accessorKey: "customerName",
      // meta: {
      //   headerClass: "min-w-[100px]",
      //   cellClass: "min-w-[100px]",
      // },
      enableHiding: false,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column} 
          title="Requestor"
          className="ml-2"
        />
      ),
      cell: ({ row }) => (
        <div className="flex items-center w-full ml-2">
          <Avatar className="hover:border-2 lg h-[30px] w-[30px]">
            <AvatarImage src={row?.original.customerImage || ""} />
            <AvatarFallback className="bg-background">
              <UserIcon className="text-primary" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="ps-2 font-semibold">
              {row?.original.customerName}
            </span>
            <span className="ps-2 pt-0 text-muted-foreground text-xs italic">
              {row?.original.customerEmail}
            </span>
          </div>
        </div>
      ),
    },

    // deliveryStatus
    {
      accessorKey: "deliveryStatus",
      meta: {
        headerClass: "w-[100px]",
        cellClass: "w-[100px]",
      },
      enableHiding: true,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Delivery Status"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        const role = row?.original.deliveryStatus;

        const variantMap: Record<string, "success" | "destructive" | "warning" | "primary"> = {
          CANCELED:       "destructive",
          PREPARING:      "warning",
          FOR_DELIVERY:   "primary",
          NO_SHOW:        "destructive",
          COMPLETED:      "success",
        };

        const badgeVariant = variantMap[role] ?? "primary";

        return (
          <div className="flex items-center justify-center">
            <Badge
              variant={badgeVariant}
              className="text-xs px-2 py-1 font-semibold"
            >
              {row?.original.deliveryStatus}
            </Badge>
          </div>
        );
      },
    },

    // Transaction Status
    {
      accessorKey: "status",
      meta: {
        headerClass: "w-[100px]",
        cellClass: "w-[100px]",
      },
      enableHiding: true,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Transaction Status"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        const role = row?.original.status;

        const variantMap: Record<string, "success" | "destructive" | "warning" | "primary"> = {
          CANCELLED:      "destructive",
          PENDING:        "warning",
          COMPLETED:      "success",
        };

        const badgeVariant = variantMap[role] ?? "primary";

        return (
          <div className="flex items-center justify-center">
            <Badge
              variant={badgeVariant}
              className="text-xs px-2 py-1 font-semibold"
            >
              {row?.original.status}
            </Badge>
          </div>
        );
      },
    },

    // totalAmount
    {
      accessorKey: "totalAmount",
      enableHiding: true,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column} 
          title="Total Price"
          className="ml-2"
        />
      ),
      cell: ({ row }) => (
        <div className="flex items-center w-full ml-2">
          {formatPrice(row?.original.totalAmount)}
        </div>
      ),
    },

    // paymentMethod
    {
      accessorKey: "paymentMethod",
      meta: {
        headerClass: "w-[100px]",
        cellClass: "w-[100px]",
      },
      enableHiding: true,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Payment mode"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        const role = row?.original.paymentMethod;

        const variantMap: Record<string, "success" | "destructive" | "warning" | "primary"> = {
          CASH:           "success",
          CARD:           "warning",
          E_WALLET:       "destructive",
          BANK_TRANSFER:  "primary",
        };

        const badgeVariant = variantMap[role] ?? "primary";
        return (
          <div className="flex items-center justify-center">
            <Badge
              variant={badgeVariant}
              className="text-xs px-2 py-1 font-semibold"
            >
              {row?.original.paymentMethod}
            </Badge>
          </div>
        );
      },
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
        <StoreActions
          id={row.original.id}
        />
    },
  )
  return columns;
}

