import React from 'react'
import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";

interface LogoProps {
  isCollapsible?: boolean;
};

export const Logo = ({
  isCollapsible
}: LogoProps) => {

  return (
    <Link href="/">
      <div className="pl-2 hover:opacity-75 transition flex items-center text-center gap-0.5">
        <Image
          src="/logo.png"
          alt="Logo"
          height={34}
          width={34}
        />
        <div className={cn(
          "text-4xl font-semibold",
          isCollapsible && "hidden"
        )}>
          RushIt
        </div>
      </div>
    </Link>
  );
};

