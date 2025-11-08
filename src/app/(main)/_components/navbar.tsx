"use client"

import { ExtendedUser } from "@/types/next-auth";

import { CartButton } from "@/features/carts/components/cart-button";
import { UserButton } from "@/features/authentication/components/user-button";

import { Logo } from "@/components/custom/logo";
import { useIsMobile } from "@/hooks/use-mobile";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/custom/mode-toggle";

interface NavbarProps {
  user: ExtendedUser;
};

export const Navbar = ({
  user
}: NavbarProps) => {
  const isMobile = useIsMobile();

  return (
    <nav className="z-50 fixed top-0 px-4 w-full h-16 border-b shadow-sm bg-card flex items-center justify-between">
      {/* left side. */}
      <div className="flex items-center gap-x-2">
        { isMobile &&
          <SidebarTrigger size="lg"/>
        }
        <Logo />
      </div>
       {/* right side. */}
      <div className="flex items-center gap-x-2.5 pr-4">
        <CartButton />
        <ModeToggle />
        <UserButton 
          userImage={user?.image || ""}
          userName={user?.name || ""}
        />
      </div>
    </nav>
  );
};