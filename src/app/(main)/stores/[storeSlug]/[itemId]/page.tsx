
"use server"

import { redirect } from "next/navigation";

import { getStoreBySlug } from "@/features/stores/utils/stores";
import { ItemDetailSection } from "@/features/items/components/item-details-section";

import { BackButton } from "@/components/custom/back-button";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ storeSlug: string, itemId: string }>
}) {
  const { storeSlug, itemId } = await params;
  const store = await getStoreBySlug(storeSlug)
  if ( !store ) {
    redirect("/home");
  }

  return (
    <div className="flew flex-row">
      <div>
        <div className="flex justify-between">
          <div>
            <h1 className="pb-2 font-semibold text-3xl">{store.name}</h1>
            <h2 className="pb-5 text-muted-foreground">{store.address}</h2>
          </div>
          <BackButton />
        </div>
        <ItemDetailSection 
          id={Number(itemId)}
          storeSlug={store.slug}
        />
      </div>
    </div>
  )
}