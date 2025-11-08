import { Navbar } from "./_components/navbar";
import { redirect } from "next/navigation";

import { ProtectedPage } from "@/features/authentication/utils/protected-page";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./_components/app-sidebar";
import { getCurrentUser } from "@/features/authentication/utils/auth";

interface MainLayoutProps {
  children: React.ReactNode;
};

const MainLayout = async ({ children }: MainLayoutProps) => {
  await ProtectedPage();

  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <Navbar user={user}/>
      <div className="overflow-x-auto max-w-screen-2xl mx-auto w-full pt-16">
        <div className="px-4 py-4 w-full h-full">
          {children}
        </div>
      </div>
    </SidebarProvider>
  );
}
 
export default MainLayout;