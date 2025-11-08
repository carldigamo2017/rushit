"use client"

import { useState } from "react";

import { RoleChangeRequestForm } from "@/features/roleChangeRequests/components/role-change-request-form";

import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import { HomeCard } from "@/components/custom/home-card";
import { FormModal } from "@/components/custom/form-modal";
import { ApplicationFormEnum } from "@/constants/system-roles";

type Props = {
  userId: string;
}

export const JobOppurtunitesCards = ({
  userId
}: Props) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(ApplicationFormEnum.USER);
  const { isMobile, state } = useSidebar();

  const handleRiderApplication = async () => {
    setTimeout(async () => {
      setPosition(ApplicationFormEnum.DELIVERY_RIDER);
      setOpen(true);
    }, 0);
  }

  const handleStorePersonelApplication = async () => {
    setTimeout(async () => {
      setPosition(ApplicationFormEnum.STORE_OWNER);
      setOpen(true);
    }, 0);
  }

  return (
    <>
      <FormModal
        title={"RoleChangeRequestFormModal"}
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <RoleChangeRequestForm 
          userId={userId}
          role={position}
          onClose={() => setOpen(false)}
        />
      </FormModal>
      <div className={cn(
        "w-full gap-4 grid",
        isMobile && "flex flex-col items-center",
        (state !== "expanded")
          ? "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
      )}>
        <HomeCard
          title={"Do you want to become a rider?"}
          image={"/rider.jpg"}
          description="Able to earn income thru successful deliveries."
          actionLabel="Apply Now!"
          onAction={handleRiderApplication}
        />
        <HomeCard
          title={"Do you want to become a Store Owner/Manager?"}
          image={"/store.jpg"}
          description="Create/Manage online stores and start earning income thru online selling."
          actionLabel="Apply Now!"
          onAction={handleStorePersonelApplication}
        />
      </div>
    </>
  )
}