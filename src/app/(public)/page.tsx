
// import { currentUser } from "@/features/authentication/utils/auth";

// import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export default async function Home() {
  // const user = await currentUser();

  // currently empty, so redirect first to signin page.
  redirect("/sign-in");

  // TODO: create landing page here.
  return (
    <div className="flew flex-row">
      <div>
        Public
      </div>
    
    </div>
  );
}
