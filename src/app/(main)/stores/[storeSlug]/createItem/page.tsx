
"use server"

import { redirect } from "next/navigation";

import { getStoreBySlug } from "@/features/stores/utils/stores";
import { ItemForm } from "@/features/items/components/item-form";

import { BackButton } from "@/components/custom/back-button";

export default async function CreateItemPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>
}) {
  const { storeSlug } = await params;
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
        <ItemForm 
          // id={Number(itemId)}
          storeId={store.id}
          storeSlug={store.slug}
          isCreate={true}
          isReadOnly={false}
        />
      </div>
    </div>
  )
}