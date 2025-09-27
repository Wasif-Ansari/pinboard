import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pinboard - Investigative Board App',
  description: 'A collaborative pinboard application for organizing investigations, research, and visual thinking',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster 
          position="top-center" 
          richColors 
          closeButton 
        />
      </body>
    </html>
  )
}