"use server"

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/authentication/utils/auth";

import { RoleChangeRequestSection } from "@/features/roleChangeRequests/components/role-change-requests-section";

export default async function SeekersPage() {
  const user = await getCurrentUser();
  if (!user || !user.id) {
    redirect("/sign-in");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN") {
    redirect("/home");
  }

  return (
    <div className="flex flex-col w-full h-full bg-card rounded-2xl border shadow-2xl p-4">
      <h1 className="pb-2 font-semibold text-3xl">Job/Opputunity Seekers</h1>
      <h2 className="pb-5 text-muted-foreground">Manage job/opputunity seekers.</h2>
      <RoleChangeRequestSection />
    </div>
  );
}