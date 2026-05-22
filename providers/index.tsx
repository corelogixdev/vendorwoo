'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { QueryProvider } from './query-provider'
import { Toaster } from '@/components/ui/sonner'
import type { ReactNode } from 'react'

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryProvider>
        {children}
        <Toaster richColors position="top-right" closeButton />
      </QueryProvider>
    </NextThemesProvider>
  )
}
