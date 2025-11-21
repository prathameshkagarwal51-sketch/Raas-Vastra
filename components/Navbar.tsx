"use client"
import Link from "next/link"
import { useState } from "react"
import { useCart } from "./CartContext"

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { count } = useCart()

  return (
    <header className="w-full border-b bg-white/60 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7A1E2E] to-[#005F57] flex items-center justify-center text-white font-serif text-lg">
                RV
              </div>
              <div>
                <div className="text-lg font-serif">Raas Vastra</div>
                <div className="text-xs text-gray-500 -mt-0.5">Where tradition dances</div>
              </div>
            </Link>
          </div>

          {/* Search (desktop) */}
          <div className="flex-1 px-4 hidden md:flex">
            <div className="w-full max-w-xl mx-auto">
              <label htmlFor="search" className="sr-only">Search sarees</label>
              <div className="relative">
                <input
                  id="search"
                  placeholder="Search fabric, weave, colour (e.g. silk, banarasi, peacock green)"
                  className="w-full border rounded-full py-2 px-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
                <button className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1.5 text-sm rounded-full bg-amber-50 border">Search</button>
              </div>
            </div>
          </div>

          {/* Icons */}
          <div className="flex items-center gap-3">
            <Link href="/wishlist" className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-gray-50">
              <span aria-hidden>❤️</span>
              <span className="text-sm">Wishlist</span>
            </Link>

            <Link href="/cart" className="inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-50">
              <span aria-hidden>🛒</span>
              <span className="text-sm hidden sm:inline">Cart</span>
              {count > 0 && <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">{count}</span>}
            </Link>

            <Link href="/account" className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-50">
              <span aria-hidden>👤</span>
              <span className="text-sm">Account</span>
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden inline-flex items-center justify-center p-2 rounded hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              <span aria-hidden>☰</span>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <nav className="md:hidden mt-3 pb-3 border-t">
            <div className="flex flex-col gap-2">
              <Link href="/shop" className="px-3 py-2 rounded hover:bg-gray-50">Shop</Link>
              <Link href="/collections" className="px-3 py-2 rounded hover:bg-gray-50">Collections</Link>
              <Link href="/wishlist" className="px-3 py-2 rounded hover:bg-gray-50">Wishlist</Link>
              <Link href="/cart" className="px-3 py-2 rounded hover:bg-gray-50">Cart</Link>
              <Link href="/account" className="px-3 py-2 rounded hover:bg-gray-50">Account</Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
