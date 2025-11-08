
"use server"

import { redirect } from "next/navigation";

import { getStoreBySlug } from "@/features/stores/utils/stores";

import { ItemForm } from "@/features/items/components/item-form";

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
        <h1 className="pb-2 font-semibold text-3xl">{store.name}</h1>
        <h2 className="pb-5 text-muted-foreground">{store.address}</h2>
        <ItemForm 
          id={Number(itemId)}
          storeId={store.id}
          storeSlug={store.slug}
          isUpdate={true}
          isReadOnly={false}
        />
      </div>
    </div>
  )
}