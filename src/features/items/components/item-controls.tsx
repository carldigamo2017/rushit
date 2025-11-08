"use client"

import { useRouter } from "next/navigation";
import { CirclePlus, BriefcaseBusiness } from "lucide-react";

import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";

import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/custom/back-button";

interface ItemCardsProps {
  storeSlug: string;
}

export const ItemControls = ({
  storeSlug
}: ItemCardsProps) => {
  const router = useRouter();
  const currentUserQuery = useGetCurrentUser();

  if (!storeSlug) return null;
  if (currentUserQuery.isPending 
    || currentUserQuery.data === undefined
    || currentUserQuery.data.id === undefined
  ) {
    return null;
  }

  let isAuthorized = true;
  if (currentUserQuery.data.role !== "STORE_OWNER"
    && currentUserQuery.data.role !== "ADMIN"
    && currentUserQuery.data.role !== "SUPER_ADMIN"
  ) {
    isAuthorized = false;
  }

  const onAction = () => {
    router.push(`/stores/${storeSlug}/createItem`);
  }

  const onActionTransaction = () => {
    router.push(`/stores/${storeSlug}/transactions`);
  }

  return (
    <div className="flex space-x-2">
      {isAuthorized && (
        <Button onClick={onAction}>
          <CirclePlus className="h-4 w-4"  />
          <span className="hidden md:inline">Add Item</span>
        </Button>
      )}
      {isAuthorized && (
        <Button onClick={onActionTransaction}>
          <BriefcaseBusiness className="h-4 w-4"/>
          <span className="hidden md:inline">Transaction</span>
        </Button>
      )}
      <BackButton/>
    </div>
  )
}