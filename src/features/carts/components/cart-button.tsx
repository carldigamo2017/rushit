'use client'

import { useState } from "react";
import { ShoppingCart } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { FormModal } from "@/components/custom/form-modal";

import { CartForm } from "./cart-form";

export function CartButton() {
  const [open, setOpen] = useState(false);

  const handleOpen = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      setOpen(true);
    }, 0);
  }
  return (
    <>
      <FormModal
        title={"CartFormModal"}
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <CartForm
          onClose={() => setOpen(false)}
        />
      </FormModal>
      <Button
        className={`
          relative rounded-full border-2 border-green-400
          text-green-700 bg-green-200/20 
          transition-all duration-300 ease-in-out
          hover:bg-green-500/80 hover:text-white hover:shadow-[0_0_10px_rgba(34,197,94,0.7)]
          dark:border-green-500 dark:text-green-300 dark:bg-green-300/10
          dark:hover:bg-green-500/80 dark:hover:text-white dark:hover:shadow-[0_0_10px_rgba(34,197,94,0.7)]
        `}
        variant="outline"
        size="icon"
        onClick={handleOpen}
      >
        <ShoppingCart className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <ShoppingCart className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>
    </>
  )
}
