
import { UserSettingsAndProfileForm } from "@/features/users/components/user-settings-and-profile-form";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params

  return (
    <div>
      <UserSettingsAndProfileForm 
        userId={userId}
      />
    </div>
  )
}
