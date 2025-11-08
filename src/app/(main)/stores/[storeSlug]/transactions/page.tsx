"use server"

import { redirect } from "next/navigation";

import { getStoreBySlug } from "@/features/stores/utils/stores";
import { getCurrentUser } from "@/features/authentication/utils/auth";
import { StoreTransactionsSection } from "@/features/transactions/components/store-transactions-section";

export default async function StoreTransactionsPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>
}) {
  const { storeSlug } = await params;
  const store = await getStoreBySlug(storeSlug)
  if ( !store ) {
    redirect("/home");
  }

  const user = await getCurrentUser();
  if (!user || !user.id) {
    redirect("/sign-in");
  }
  if (user.role === "USER" || user.role === "DELIVERY_RIDER") {
    redirect("/home");
  }

  return (
    <div className="flex flex-col w-full h-full bg-card rounded-2xl border shadow-2xl p-4">
      <h1 className="pb-2 font-semibold text-3xl">Transactions</h1>
      <h2 className="pb-5 text-muted-foreground">Manage store transactions.</h2>
      <StoreTransactionsSection storeId={store.id} />
    </div>
  );
}