"use server"

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/authentication/utils/auth";

import { Separator } from "@/components/ui/separator";
import { StoreCards } from "./_components/store-cards";
import { JobOppurtunitesCards } from "./_components/job-opputunites-cards";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user || !user.id) {
    redirect("/sign-in");
  }

  return (
    <div className="flew flex-row">
      <div>
        <div className='text-xl font-semibold pb-3'>
          Stores
        </div>
        <StoreCards/>

        <Separator className="my-4" />

        <div className='text-xl font-semibold pb-3'>
          Jobs/Opportunities
        </div>
        <JobOppurtunitesCards userId={user.id}/>
      </div>
    </div>
  );
}
