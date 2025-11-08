"use server"

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/authentication/utils/auth";

import { StoresSection } from "@/features/stores/components/stores-section";

export default async function StoresPage() {
  const user = await getCurrentUser();

  if (!user || !user.id) {
    redirect("/sign-in");
  }

  if (user.role === "USER" || user.role === "DELIVERY_RIDER") {
    redirect("/home");
  }
  return (
    <div className="flex flex-col w-full h-full bg-card rounded-2xl border shadow-2xl p-4">
      <h1 className="pb-2 font-semibold text-3xl">Stores Information</h1>
      <h2 className="pb-5 text-muted-foreground">Manage stores information and settings.</h2>
      <StoresSection />
    </div>
  );
}