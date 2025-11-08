
"use client";

import { cn } from "@/lib/utils";
import { UserRoleDB } from "@/db/schema/users";
import { useIsMobile } from "@/hooks/use-mobile";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FormSystemRoleEnum } from "@/constants/system-roles";

import { useGetUser } from "../api/use-get-user";
import { PersonalInfomationForm } from "./personal-information-form";

interface UserSettingsAndProfileFormProps {
  userId: string
  isFormModal?: boolean
  systemRoles?: FormSystemRoleEnum;
}

export const UserSettingsAndProfileForm = ({
  userId,
  isFormModal = false,
  systemRoles = FormSystemRoleEnum.VIEWER,
}: UserSettingsAndProfileFormProps) => {
  const userQuery = useGetUser(userId);
  
  const isPending = 
    userQuery.isLoading;

  const defaultValues = userQuery.data? 
  {
    name:               userQuery.data.name || null,
    firstName:          userQuery.data.firstName || null,
    lastName:           userQuery.data.lastName || null,
    middleName:         userQuery.data.middleName || null,
    email:              userQuery.data.email || "", // Ensure email is a string
    role:               userQuery.data.role || UserRoleDB.USER, // Default to a valid role
    isTwoFactorEnabled: userQuery.data.isTwoFactorEnabled, // Boolean or undefined
    birthDate:          userQuery.data.birthDate ? new Date(userQuery.data.birthDate) : null, // Ensure proper date or null
    address:            userQuery.data.address || null,
    image:              userQuery.data.image ?? undefined,
    contactNo:          userQuery.data.contactNo || null,
  } : {
    name:               null,
    firstName:          null,
    lastName:           null,
    middleName:         null,
    email:              "",
    role:               UserRoleDB.USER, // Provide a default value
    isTwoFactorEnabled: false,
    birthDate:          null,
    address:            null,
    image:              "",
    contactNo:          null,
  };

  const isMobile = useIsMobile();

  return (
    <div className={cn("w-auto shadow-2xl rounded-2xl")}>
      <ScrollArea className={cn(
        "bg-card rounded-2xl border p-4",
        !isFormModal ? "h-full"
          : "h-[90vh]",
        (isFormModal && isMobile) ? "w-[90vw] sm:w-[80vw] md:w-full "
          : "w-full"
      )}>
        {isPending ?
          (
            <PersonalInfomationForm.Skeleton isFormModal={isFormModal}/>
          ) : (
            <PersonalInfomationForm
              defaultValues={defaultValues}
              isOAuth={userQuery.data?.isOAuth}
              isFormModal={isFormModal}
              systemRoles={systemRoles}
              userId={userId}
            />
          )
        }
      </ScrollArea>
    </div>
  );
};