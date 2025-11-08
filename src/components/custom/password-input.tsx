import * as React from "react"

import { cn } from "@/lib/utils"
import { useState } from 'react';
import { Eye } from "lucide-react";
import { EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";


const PasswordInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, placeholder, ...props }, ref) => {
    const [isVisible, setIsVisible] = useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);
    return (
      <div className="flex w-full min-w-max items-center space-x-2">
        <Input
          placeholder={isVisible ? placeholder : "******" }
          type={isVisible ? "text" : "password"}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          ref={ref}
          {...props}
        />

        <button className="focus:outline-none" type="button" onClick={toggleVisibility}>
          { !isVisible ? 
            <EyeOff className="text-2xl text-primary-700 pointer-events-none" />
            : 
            <Eye className="text-2xl text-primary-700 pointer-events-none" />
          }
        </button>
      </div>
    )
  }
)
PasswordInput.displayName = "PasswordInput"

export { PasswordInput }