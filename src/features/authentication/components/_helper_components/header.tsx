import { Poppins } from "next/font/google";
import Image from "next/image";

import { cn } from "@/lib/utils";

const font = Poppins({
  subsets: ["latin"],
  weight: ["600"],
});

interface HeaderProps {
  label: string;
};

export const Header = ({
  label,
}: HeaderProps) => {
  return (
    <div className="w-full flex flex-col gap-y-2 items-center justify-center">
      <div className="w-full flex justify-center items-center gap-x-0.5">
        <Image
          src="/logo.png"
          width={40}
          height={40}
          alt="Logo of the app."
        />
        <h1 className={cn(
          "text-5xl font-bold",
          font.className
        )}>
          RushIt
        </h1>
      </div>
      <h2 className={cn(
        "text-md font-semibold",
        font.className,
      )}>
        🔐 Authenticate
      </h2>
      <p className="text-muted-foreground text-sm">
        {label}
      </p>
    </div>
  );
};
