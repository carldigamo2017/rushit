"use server"

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/authentication/utils/auth";
import { RiderTransactionsSection } from "@/features/transactions/components/rider-transactions-section";

import { Separator } from "@/components/ui/separator";
// import { StoreCards } from "./_components/store-cards";
// import { JobOppurtunitesCards } from "./_components/job-opputunites-cards";

export default async function TransactionPage() {
  const user = await getCurrentUser();
  if (!user || !user.id) {
    redirect("/sign-in");
  }

  return (
    <div className="flex flex-col w-full h-full bg-card rounded-2xl border shadow-2xl p-4">
      <h1 className="pb-2 font-semibold text-3xl">Ongoing Transactions</h1>
      <h2 className="pb-5 text-muted-foreground">Manage ongoing requests from the customers.</h2>
      <RiderTransactionsSection />
    </div>
  );
}
