"use client"

import * as React from "react";

import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";

import { DataTable } from "@/components/custom/data-table";
import { useGetUsers } from "../api/use-get-users";
import { UsersColumns } from "./_helper_components/users-columns";
import { useBulkDeleteUsers } from "../api/use-bulk-delete-users";

export const UsersInformationSection = () => {
  const usersQuery = useGetUsers();
  const users = usersQuery.data || [];
  const deleteItems = useBulkDeleteUsers();

  const CurrentUserQuery = useGetCurrentUser();
  const currentUser = CurrentUserQuery.data

  // Pass role info to column generator
  const columns = React.useMemo(
    () => UsersColumns({ currentUser }),
    [currentUser]
  )

  const isPending = 
    usersQuery.isLoading ||
    CurrentUserQuery.isLoading ||
    deleteItems.isPending;

  return (
    <div>
      <DataTable
        columns={columns}
        data={users}
        isPagination={true}
        paginationSize={30}
        isPending={isPending}
        filterKey="name"
        onDelete={(row) => {
          const ids = row.map((r) => r.original.id);
          deleteItems.mutate({ ids });
        }}
      />
    </div>
  )
}