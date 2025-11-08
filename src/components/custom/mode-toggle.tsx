'use client'

import { useTheme } from 'next-themes'
import { MoonIcon, SunIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function ModeToggle() {
  const { setTheme, resolvedTheme } = useTheme()

  const isDark = resolvedTheme === 'dark'

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  return (
    <Button
      className="rounded-full dark:border-0 border-2 border-orange-300 text-yellow-500 bg-yellow-300 bg-opacity-10 hover:bg-orange-500/80 hover:opacity-90 hover:text-white dark:bg-opacity-20 dark:bg-orange-400 dark:text-gray-200 dark:hover:bg-orange-500/80 dark:hover:opacity-90 dark:hover:text-white"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
    >
      <SunIcon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <MoonIcon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
