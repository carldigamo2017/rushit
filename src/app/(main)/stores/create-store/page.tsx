
"use client"

// import {UserSettingsAndProfileForm } from "@/features/users/components/user-settings-and-profile-form";
import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";
import { StoreForm } from "@/features/stores/components/store-form";

export default function CreateStorePage() {
  const currentUserMutation = useGetCurrentUser();

  if (currentUserMutation.isPending 
    || currentUserMutation.data === undefined
    || currentUserMutation.data.id === undefined
  ) {
    return null;
  }

  if (currentUserMutation.data.role !== "STORE_OWNER"
    && currentUserMutation.data.role !== "ADMIN"
    && currentUserMutation.data.role !== "SUPER_ADMIN"
  ) {
    return null;
  }

  return (
    <StoreForm 
      isCreate={true}
    />
  )
}