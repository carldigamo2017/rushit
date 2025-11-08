"use client"

import { DataTable } from "@/components/custom/data-table";

import { useGetStores } from "../api/use-get-stores";
import { StoreColumns } from "./_helper_components/store-columns";
import { useBulkDeleteStores } from "../api/use-bulk-delete-stores";

export const StoresSection = () => {
  const storesQuery = useGetStores();
  const storesData = storesQuery.data || [];
  const deleteItems = useBulkDeleteStores();
  const columns = StoreColumns();

  const isPending = 
    storesQuery.isLoading ||
    deleteItems.isPending;

  return (
    <div>
      <DataTable
        columns={columns}
        data={storesData}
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