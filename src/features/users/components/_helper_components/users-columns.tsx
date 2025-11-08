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
import { UserRoleDB } from "@/db/schema/users";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTableColumnHeader } from "@/components/custom/data-table-column-header"

import { Actions } from "./actions";
import { SelectUserStatus } from "./select-user-status";

interface UsersColumnsProps {
  currentUser?: {
    role?: string
    isSA?: boolean
  }
}

// to expect only get the success format, add "200" to the typeof client.api.categories.$get.
// to only get the first element of the data, add "["data"][0]"
export type ResponseType = InferResponseType<typeof client.api.users.$get, 200>["data"][0];

export function UsersColumns({ currentUser }: UsersColumnsProps): ColumnDef<ResponseType>[] {
  const columns: ColumnDef<ResponseType>[] = [];

  const isSuperAdmin = currentUser?.isSA || currentUser?.role === UserRoleDB.SUPER_ADMIN
  const isAdmin = currentUser?.role === UserRoleDB.ADMIN

  // Add select column only for Super Admin only.
  if (isSuperAdmin) {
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
  }

  // available for non-admin users.
  columns.push(
    {
      accessorKey: "name",
      meta: {
        headerClass: "min-w-[150px]",
        cellClass: "min-w-[150px]",
      },
      enableHiding: false,
      enableSorting: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column} 
          title="User"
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
            <span className="ps-2 pt-0 text-muted-foreground text-xs italic">
              {row?.original.email}
            </span>
          </div>
        </div>
      ),
    },

    {
      accessorKey: "role",
      meta: {
        headerClass: "w-[150px]",
        cellClass: "w-[150px]",
      },
      enableSorting: true,
      enableHiding: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Role"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        const role = row?.original.role;

        const variantMap: Record<string, "success" | "destructive" | "warning" | "primary"> = {
          SUPER_ADMIN:    "destructive",
          ADMIN:          "destructive",
          STORE_OWNER:    "success",
          STORE_MANAGER:  "success",
          RIDER:          "warning",
          USER:           "primary",
        };

        const badgeVariant = variantMap[role] ?? "primary";

        return (
          <div className="flex items-center justify-center">
            <Badge
              variant={badgeVariant}
              className="text-xs px-2 py-1 font-semibold"
            >
              {row?.original.role}
            </Badge>
          </div>
        );
      },
    },

    {
      accessorKey: "status", 
      meta: {
        headerClass: "w-[150px]",
        cellClass: "w-[150px]",
      },
      enableSorting: true,
      enableHiding: true,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Status"
          className="justify-center"
        />
      ),

      cell: ({ row }) => {
        return (
          <SelectUserStatus
            id={row.original.id}
            isAdmin={isSuperAdmin || isAdmin}
            status={row.original.status}
          />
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
        <Actions
          id={row.original.id}
          isAdmin={isSuperAdmin || isAdmin}
          isSuperAdmin={isSuperAdmin}
        />
    },
  )
  return columns;
}

