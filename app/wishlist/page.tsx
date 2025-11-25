"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchWishlistProducts } from "@/lib/wishlist";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/types/db";

export default function WishlistPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetchWishlistProducts();
        setItems(res.items);
        setIsLoggedIn(res.isLoggedIn);
      } catch (e) {
        console.error("Wishlist load error:", e);
        setMessage("Failed to load wishlist.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight mb-3">
          My Wishlist
        </h1>
        <p>Loading your wishlist…</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight mb-3">
          My Wishlist
        </h1>
        <p>You need to log in to view your wishlist.</p>
        <Link
          href="/auth/login?redirect=/wishlist"
          className="text-sm underline"
        >
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">My Wishlist</h1>
      <p className="text-sm text-neutral-600">
        Sarees you’ve saved to revisit later.
      </p>

      {message && (
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {message}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed px-4 py-6 text-sm text-neutral-600">
          Your wishlist is empty.
          <br />
          <Link href="/products" className="mt-1 inline-block text-xs underline">
            Browse sarees
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </section>
      )}
    </main>
  );
}

