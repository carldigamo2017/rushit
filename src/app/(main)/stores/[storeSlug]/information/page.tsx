"use server"

import { redirect } from "next/navigation";

import { getStoreBySlug } from "@/features/stores/utils/stores";
import { StoreForm } from "@/features/stores/components/store-form";
import { getCurrentUser } from "@/features/authentication/utils/auth";

export default async function StoreInformationPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>
}) {
  const user = await getCurrentUser();
  if (user?.role !== "STORE_OWNER"
    && user?.role !== "ADMIN"
    && user?.role !== "SUPER_ADMIN"
  ) {
    return null;
  }

  const { storeSlug } = await params;
  const store = await getStoreBySlug(storeSlug)
  if ( !store ) {
    redirect("/home");
  }

  return (
    <StoreForm
      id={store?.id}
      isCreate={false}
    />
  )
}