"use client"

import { DataTable } from "@/components/custom/data-table";

import { useGetTransactions } from "../api/use-get-transactions";
import { MyTransactionsColumns } from "./_helper_components/my-transactions-columns";
import { useBulkDeleteTransactions } from "../api/use-bulk-delete-transactions";

interface HistoryTransactionsSectionProps {
  userId?: string;
}

export const HistoryTransactionsSection = ({
  userId,
}: HistoryTransactionsSectionProps) => {
  const transactionsQuery = useGetTransactions();
  const transactionsData = transactionsQuery.data || [];
  const deleteItems = useBulkDeleteTransactions();
  const columns = MyTransactionsColumns();

  const isPending = 
    transactionsQuery.isLoading ||
    deleteItems.isPending;

  const transactions = transactionsData.filter(
    (t) =>
      t.userId === userId &&
      t.deliveryStatus === "COMPLETED" ||
      t.deliveryStatus === "CANCELED" || t.deliveryStatus === "NO_SHOW"
  );

  return (
    <div>
      <DataTable
        columns={columns}
        data={transactions}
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