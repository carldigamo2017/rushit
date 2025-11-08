"use client"

import { DataTable } from "@/components/custom/data-table";

import { useGetTransactions } from "../api/use-get-transactions";
import { StoreTransactionsColumns } from "./_helper_components/store-transactions-columns";
import { useBulkDeleteTransactions } from "../api/use-bulk-delete-transactions";


export const AllTransactionsSection = () => {
  const transactionsQuery = useGetTransactions();
  const transactionsData = transactionsQuery.data || [];
  const deleteItems = useBulkDeleteTransactions();
  const columns = StoreTransactionsColumns();

  const isPending = 
    transactionsQuery.isLoading ||
    deleteItems.isPending;

  return (
    <div>
      <DataTable
        columns={columns}
        data={transactionsData}
        isPagination={true}
        paginationSize={30}
        isPending={isPending}
        filterKey="id"
        onDelete={(row) => {
          const ids = row.map((r) => r.original.id);
          deleteItems.mutate({ ids });
        }}
      />
    </div>
  )
}