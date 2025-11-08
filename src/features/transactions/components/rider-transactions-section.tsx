"use client"

import { DataTable } from "@/components/custom/data-table";

import { useGetTransactions } from "../api/use-get-transactions";
import { RiderTransactionsColumns } from "./_helper_components/rider-transactions-columns";
import { useBulkDeleteTransactions } from "../api/use-bulk-delete-transactions";

interface StoreTransactionsSectionProps {
  storeId?: number;
}

export const RiderTransactionsSection = ({
  storeId,
}: StoreTransactionsSectionProps) => {
  const riderTransactionsQuery = useGetTransactions();
  const riderTransactionsData = riderTransactionsQuery.data || [];
  const deleteItems = useBulkDeleteTransactions();
  const columns = RiderTransactionsColumns();

  const isPending = 
    riderTransactionsQuery.isLoading ||
    deleteItems.isPending;

  const riderTransactions = riderTransactionsData.filter(
    (t) => t.deliveryStatus === "FOR_DELIVERY"
  );

  return (
    <div>
      <DataTable
        columns={columns}
        data={riderTransactions}
        isPagination={true}
        paginationSize={20}
        isPending={isPending}
        // filterKey="id"
      />
    </div>
  )
}