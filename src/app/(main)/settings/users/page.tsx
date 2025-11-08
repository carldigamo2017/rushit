
// import { ProtectedPage } from "@/features/authentication/utils/protected-page";
import { UsersInformationSection } from "@/features/users/components/users-information-section";

export default async function UsersSettingsPage() {
  // await ProtectedPage();
  return (
    <div className="flex flex-col w-full h-full bg-card rounded-2xl border shadow-2xl p-4">
      <h1 className="pb-2 font-semibold text-3xl">Users Information</h1>
      <h2 className="pb-5 text-muted-foreground">Manage users information and settings.</h2>
      <UsersInformationSection />
    </div>
  );
}