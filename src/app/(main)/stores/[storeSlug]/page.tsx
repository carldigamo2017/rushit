
"use server"

import { redirect } from "next/navigation";

import { getStoreBySlug } from "@/features/stores/utils/stores";
import { getItemsByStoreId } from "@/features/items/utils/items";
import { ItemControls } from "@/features/items/components/item-controls";
import { ItemCardsSection } from "@/features/items/components/item-card-section";

export default async function StorePage({
  params,
}: {
  params: Promise<{ storeSlug: string }>
}) {
  const { storeSlug } = await params;
  const store = await getStoreBySlug(storeSlug)
  if ( !store ) {
    redirect("/home");
  }

  const items = await getItemsByStoreId(store.id);
  if ( !items ) {
    redirect(`/stores/${storeSlug}`);
  }

  return (
    <div className="flew flex-row">
      <div className="w-full flex justify-between">
        <div>
          <h1 className="pb-2 font-semibold text-3xl">{store.name}</h1>
          <h2 className="pb-5 text-muted-foreground">{store.address}</h2>
        </div>
        <ItemControls storeSlug={storeSlug}/>
      </div>
      <ItemCardsSection storeSlug={storeSlug}/>
    </div>
  )
}