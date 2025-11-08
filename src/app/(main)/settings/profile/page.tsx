
"use client"

import {UserSettingsAndProfileForm } from "@/features/users/components/user-settings-and-profile-form";
import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";

export default function MyProfilePage() {
  const currentUserMutation = useGetCurrentUser();

  if (currentUserMutation.isPending 
    || currentUserMutation.data === undefined
    || currentUserMutation.data.id === undefined
  ) {
    return null;
  }

  return (
    <UserSettingsAndProfileForm 
      userId={currentUserMutation.data.id}
    />
  )
}