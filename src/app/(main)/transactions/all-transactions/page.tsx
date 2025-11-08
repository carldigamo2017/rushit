"use server"

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/authentication/utils/auth";
import { AllTransactionsSection } from "@/features/transactions/components/all-transactions-section";

import { Separator } from "@/components/ui/separator";
// import { StoreCards } from "./_components/store-cards";
// import { JobOppurtunitesCards } from "./_components/job-opputunites-cards";

export default async function MyTransactionPage() {
  const user = await getCurrentUser();
  if (!user || !user.id) {
    redirect("/sign-in");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN") {
    redirect("/home");
  }

  return (
    <div className="flex flex-col w-full h-full bg-card rounded-2xl border shadow-2xl p-4">
      <h1 className="pb-2 font-semibold text-3xl">All Transactions</h1>
      <h2 className="pb-5 text-muted-foreground">Manage all transactions.</h2>
      <AllTransactionsSection />
    </div>
  );
}
