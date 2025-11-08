"use client"

import { DataTable } from "@/components/custom/data-table";

import { useGetTransactions } from "../api/use-get-transactions";
import { StoreTransactionsColumns } from "./_helper_components/store-transactions-columns";
import { useBulkDeleteTransactions } from "../api/use-bulk-delete-transactions";

interface StoreTransactionsSectionProps {
  storeId?: number;
}

export const StoreTransactionsSection = ({
  storeId,
}: StoreTransactionsSectionProps) => {
  const storeTransactionsQuery = useGetTransactions();
  const storeTransactionsData = storeTransactionsQuery.data || [];
  const deleteItems = useBulkDeleteTransactions();
  const columns = StoreTransactionsColumns();

  const isPending = 
    storeTransactionsQuery.isLoading ||
    deleteItems.isPending;

  const storeTransactions = storeTransactionsData.filter(
    (t) => t.storeId === storeId
  );

  return (
    <div>
      <DataTable
        columns={columns}
        data={storeTransactions}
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