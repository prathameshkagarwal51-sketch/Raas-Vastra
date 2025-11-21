import './globals.css'
import type { ReactNode } from 'react'
import Navbar from '@/components/Navbar'
import { CartProvider } from '@/components/CartContext'

export const metadata = {
  title: 'Raas Vastra',
  description: 'Raas Vastra - Handpicked sarees inspired by Raslila'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          <main className="min-h-screen bg-white">
            {children}
          </main>
        </CartProvider>
      </body>
    </html>
  )
}
