"use client";

import {
  ArrowLeftToLine, 
  ArrowRightFromLine,
} from "lucide-react"
// import { useLocalStorage } from "usehooks-ts";

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/custom/logo";
import { cn } from "@/lib/utils";

import { SideBarItems } from "./sidebar-items";
import { Separator } from "@/components/ui/separator";

export const AppSidebar = () => {
  // TODO: add the settings to cookie.
  // const [isExpanded, setIsExpanded] = useLocalStorage<boolean>(storageKey, true);

  const { isMobile, state, toggleSidebar } = useSidebar();
  return (
    <Sidebar collapsible="icon" className="pt-16">
      {/* Header! */}
      <SidebarHeader className={cn(
        // (state !== "expanded") && "border-b",
        isMobile && "px-0 mx-0"
      )}>
        { isMobile &&
          <>
            <div className="w-full h-12 px-4">
              <Logo />
            </div>
            <Separator className="mx-0 my-0 pt-0 pl-0"/>
          </>
        }
      </SidebarHeader>

      {/* content. */}
      <SidebarContent>
        <SideBarItems />
      </SidebarContent>

      {/* Footer. */}
      {!isMobile &&
        <SidebarFooter className="border-t">
          <Button 
            className="flex justify-start text-secondary-foreground/60 hover:text-secondary-foreground m-0 p-0"
            variant="ghost"
            onClick={() => {
              toggleSidebar()
            }}
          >
            {state === "expanded" ?
              <>
                <ArrowLeftToLine className="size-4"/>
                <p>Collapsed View</p>
              </>
            :
              <ArrowRightFromLine className="size-4 p-0! m-0"/>
            }
          </Button>
        </SidebarFooter>
      }
    </Sidebar>
  )
}