"use client"

import { DataTable } from "@/components/custom/data-table";
import { useGetRoleChangeRequests } from "../api/use-get-role-change-requests";
import { RoleChangeRequestColumns } from "./_helper_components/role-change-requests-columns";
import { useBulkDeleteRoleChangeRequests } from "../api/use-bulk-delete-role-change-request";

export const RoleChangeRequestSection = () => {
  const roleChangeRequestsQuery = useGetRoleChangeRequests();
  const roleChangeRequests = roleChangeRequestsQuery.data || [];
  const deleteItems = useBulkDeleteRoleChangeRequests();
  const columns = RoleChangeRequestColumns();

  const isPending = 
    roleChangeRequestsQuery.isLoading ||
    deleteItems.isPending;

  return (
    <div>
      <DataTable
        columns={columns}
        data={roleChangeRequests}
        isPagination={true}
        paginationSize={30}
        isPending={isPending}
        filterKey="userName"
        onDelete={(row) => {
          const ids = row.map((r) => r.original.id);
          deleteItems.mutate({ ids });
        }}
      />
    </div>
  )
}