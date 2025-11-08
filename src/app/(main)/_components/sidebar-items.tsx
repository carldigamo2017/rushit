"use client"

import {
  // Map,
  Star,
  Boxes,
  Store,
  Users,
  Layout,
  UserPen,
  Motorbike,
  Handshake,
  ChevronDown,
  BookOpenText,
} from "lucide-react"
import { usePathname } from "next/navigation";

import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenuSkeleton,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { cn } from "@/lib/utils";

// application items.
const aplicationItems = [
  {
    title: "Home",
    icon: Layout,
    url: "/home",
  },
  {
    title: "Job/Opportunty Seekers",
    icon: Star,
    url: "/seekers",
  },
  {
    title: "Stores",
    icon: Store,
    url: "/stores",
  },
  // {
  //   title: "Maps",
  //   icon: Map,
  //   url: "/maps",
  // },
]

const transactionsMenuItems = [
  {
    title: "All Transactions",
    icon: Boxes,
    url: "/transactions/all-transactions",
  },
  {
    title: "My Transactions",
    icon: Handshake,
    url: "/transactions/my-transactions",
  },
  {
    title: "Ongoing Request",
    icon: Motorbike,
    url: "/transactions/request",
  },
  {
    title: "History",
    icon: BookOpenText,
    url: "/transactions/history",
  },
]

const settingsMenuItems = [
  {
    title: "Profile",
    icon: UserPen,
    url: "/settings/profile",
  },
  {
    title: "Users",
    icon: Users,
    url: "/settings/users",
  },
]

export const SideBarItems = () => {
  const pathname = usePathname();

  const currentUserMutation = useGetCurrentUser();
  if (currentUserMutation.isPending 
    || currentUserMutation.data === undefined
  ) {
    return (
      <>
        <SidebarGroup>
          <SidebarGroupLabel>Applications</SidebarGroupLabel>
          <SidebarGroupContent>
            <SideBarItems.Skeleton/>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Settings</SidebarGroupLabel>
          <SidebarGroupContent>
            <SideBarItems.Skeleton/>
          </SidebarGroupContent>
        </SidebarGroup>
      </>
    )
  }

  // ["Job/Opportunty Seekers", "Maps"]
  // Filtered applications that are not accessable by "USER".
  let filteredAplicationItems = (
      currentUserMutation.data.role === "USER" ||
      currentUserMutation.data.role === "DELIVERY_RIDER" ||
      currentUserMutation.data.role === "STORE_MANAGER" ||
      currentUserMutation.data.role === "STORE_OWNER"
    )
      ? aplicationItems.filter((aplicationItem) => !["Job/Opportunty Seekers"].includes(aplicationItem.title))
      : aplicationItems;

  filteredAplicationItems = (
      currentUserMutation.data.role === "USER" ||
      currentUserMutation.data.role === "DELIVERY_RIDER"
    )
      ? filteredAplicationItems.filter((aplicationItem) => !["Stores"].includes(aplicationItem.title))
      : filteredAplicationItems;

  let filteredTransactionsMenuItems = (
    currentUserMutation.data.role === "USER" ||
    currentUserMutation.data.role === "STORE_MANAGER" ||
    currentUserMutation.data.role === "STORE_OWNER"
  )
    ? transactionsMenuItems.filter((transactionsMenuItem) => !["Ongoing Request"].includes(transactionsMenuItem.title))
    : transactionsMenuItems;

  filteredTransactionsMenuItems = (
    currentUserMutation.data.role === "USER" ||
    currentUserMutation.data.role === "DELIVERY_RIDER" ||
    currentUserMutation.data.role === "STORE_MANAGER" ||
    currentUserMutation.data.role === "STORE_OWNER"
  )
    ? filteredTransactionsMenuItems.filter((transactionsMenuItem) => !["All Transactions"].includes(transactionsMenuItem.title))
    : filteredTransactionsMenuItems;

  const filteredSettingsMenuItems = (
    currentUserMutation.data.role === "USER" ||
    currentUserMutation.data.role === "DELIVERY_RIDER" ||
    currentUserMutation.data.role === "STORE_MANAGER" ||
    currentUserMutation.data.role === "STORE_OWNER"
  )
    ? settingsMenuItems.filter((settingsMenuItem) => !["Users"].includes(settingsMenuItem.title))
    : settingsMenuItems;

  return (
    <>
      {/* Applications */}
      <Collapsible defaultOpen className="group/collapsible">
        <SidebarGroup>
          <SidebarGroupLabel asChild>
            <CollapsibleTrigger>
              Applications
              <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
            </CollapsibleTrigger>
          </SidebarGroupLabel>
          <CollapsibleContent>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredAplicationItems.map((item) => {
                  // Match active tab by checking route prefix
                  const isActive = pathname.startsWith(item.url);

                  // default Items.
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild 
                        size="xl"
                        className={cn(
                          isActive && "bg-sidebar-accent/60 text-sidebar-accent-foreground",
                        )}
                      >
                        <a href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </CollapsibleContent>
        </SidebarGroup>
      </Collapsible>

      {/* Transactions */}
      <Collapsible defaultOpen className="group/collapsible">
        <SidebarGroup>
          <SidebarGroupLabel asChild>
            <CollapsibleTrigger>
              Transactions
              <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
            </CollapsibleTrigger>
          </SidebarGroupLabel>
          <CollapsibleContent>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredTransactionsMenuItems.map((item) => {
                  // Match active tab by checking route prefix
                  const isActive = pathname.startsWith(item.url);

                  // default Items.
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild 
                        size="xl"
                        className={cn(
                          isActive && "bg-sidebar-accent/90 text-sidebar-accent-foreground",
                        )}
                      >
                        <a href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </CollapsibleContent>
        </SidebarGroup>
      </Collapsible>

      {/* settings */}
      <Collapsible defaultOpen className="group/collapsible">
        <SidebarGroup>
          <SidebarGroupLabel asChild>
            <CollapsibleTrigger>
              Settings
              <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
            </CollapsibleTrigger>
          </SidebarGroupLabel>
          <CollapsibleContent>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredSettingsMenuItems.map((item) => {
                  // Match active tab by checking route prefix
                  const isActive = pathname.startsWith(item.url);

                  // default Items.
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild 
                        size="xl"
                        className={cn(
                          isActive && "bg-sidebar-accent/90 text-sidebar-accent-foreground",
                        )}
                      >
                        <a href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </CollapsibleContent>
        </SidebarGroup>
      </Collapsible>
    </>
  );
}

interface SidebarSkeletonProps {
  numberOfIteration?: number;
};

SideBarItems.Skeleton = function SkeletonSideBarItems({
  numberOfIteration = 3
}: SidebarSkeletonProps) {
  return ( 
    <SidebarMenu>
      {Array.from({ length: numberOfIteration }).map((_, index) => (
        <SidebarMenuItem key={index}>
          <SidebarMenuSkeleton showIcon />
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
};