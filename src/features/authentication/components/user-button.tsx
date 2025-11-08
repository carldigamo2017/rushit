"use client";

import { toast } from "sonner";
import { User as UserIcon } from 'lucide-react';
import { useEffect, useState, useTransition } from "react";
import { Settings, LogOut } from "lucide-react";
import { redirect } from "next/navigation";

import { SignOut } from "@/features/authentication/actions/sign-out";

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

type UserButtonProps = {
  userImage?: string;
  userName: string;
}

export const UserButton = ({
  userImage,
  userName,
}: UserButtonProps) => {
  // settings for modal.
  const [isMounted, setIsMounted] = useState(false);

  // // TODO: add position to the name base on every branches.
  // const params = useParams();
  // const isBranchPage = pathname.startsWith(`/org/${params.orgId}/`)

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [isPending, startTransition] = useTransition();

  const onSignOut = () => {
    // pass the values to server.
    startTransition(() => {
      SignOut()
        .then((data) => {
          if (data?.success) {
            toast.success(data.success, {richColors: true});
          }
        })
    });
  }

  const onSettingsAndProfile = () => {
    redirect("/settings/profile")
  }

  if (!isMounted || isPending) {
    return (
      <UserButton.Skeleton/>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Avatar className="hover:border-2 lg h-[40px] w-[40px]">
            <AvatarImage src={userImage || ""} />
            <AvatarFallback className="bg-background">
              <UserIcon className="text-primary"/>
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-full" align="end">
          <DropdownMenuLabel className="flex justify-start items-center space-x-2">
            <Avatar className="h-[40px] w-[40px]">
              <AvatarImage src={userImage || ""} />
              <AvatarFallback className="bg-background">
                <UserIcon className="text-primary"/>
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold">
              {userName}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-primary"/>

          {/* Dropdown option: "user settings". */}
          <span onClick={() => onSettingsAndProfile()} className="cursor-pointer">
            <DropdownMenuItem className='w-full'>
              <Settings className="h-4 w-4 mr-2" />
              Settings & Profile
            </DropdownMenuItem>
          </span>

          {/* Dropdown option: "sign-out". */}
          <DropdownMenuItem onClick={() => onSignOut()}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign-out
          </DropdownMenuItem>
          
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

UserButton.Skeleton = function SkeletonUserButton() {
  return (
    <Skeleton className="rounded-full h-[40px] w-[40px]" />
  );
};
