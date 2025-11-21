"use client"
import Link from "next/link"

export default function Hero() {
  return (
    <section className="bg-gradient-to-br from-[#fff7f5] to-white py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-semibold text-[#7A1E2E] leading-tight">
              Raas Vastra
            </h1>
            <p className="mt-4 text-lg text-gray-700 max-w-xl">
              Handpicked sarees inspired by Raslila — timeless weaves, soulful colours, crafted with devotion.
              Explore handloom silks, festive banarasis and everyday cotton weaves.
            </p>

            <div className="mt-6 flex gap-3">
              <Link href="/shop" className="inline-block rounded-md bg-[#7A1E2E] text-white px-5 py-3 font-medium shadow">
                Shop New Arrivals
              </Link>
              <Link href="/collections" className="inline-block rounded-md border border-[#7A1E2E] text-[#7A1E2E] px-5 py-3 font-medium">
                Explore Collections
              </Link>
            </div>

            <p className="mt-4 text-sm text-gray-500">
              Free shipping on orders over ₹1500 • Easy returns • Earn Raas Rewards on every purchase
            </p>
          </div>

          <div className="relative">
            <div className="aspect-[4/5] w-full rounded-lg overflow-hidden shadow-lg">
              <img
                alt="Raas Vastra saree hero"
                src="https://images.unsplash.com/photo-1520975912024-54a0d9b9a6b5?auto=format&fit=crop&w=1200&q=70"
                className="object-cover w-full h-full"
              />
            </div>
            <div className="absolute -bottom-6 right-4 bg-white rounded-lg p-3 shadow-md">
              <div className="text-xs text-gray-500">Featured</div>
              <div className="font-medium text-sm">Pure Silk Zari — Peacock Green</div>
              <div className="text-xs text-gray-400">₹8,499</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
