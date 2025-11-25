"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { Product } from "@/types/db";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();

    setLoading(true);
    setErrorMessage(null);

    supabase
      .from("products")
      .select("*")
      .eq("is_active", true) // only active sarees
      .then(({ data, error }) => {
        if (error) {
          console.error("Error fetching products:", error);
          setProducts([]);
          setErrorMessage("Failed to load sarees. Please try again.");
        } else {
          setProducts((data as Product[]) || []);
        }
        setLoading(false);
      });
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      {/* Header */}
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
          Raas Vastra
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Handpicked Sarees
        </h1>
        <p className="text-sm text-neutral-600">
          Explore our curated collection of Kanchi handloom and Kachi silk sarees.
        </p>
      </header>

      {/* States */}
      {loading ? (
        <p className="text-sm text-neutral-600">Loading sarees...</p>
      ) : errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : products.length === 0 ? (
        <div className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-neutral-600">
          No sarees are live yet. Please check back soon or contact us on WhatsApp
          for upcoming collections.
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </section>
      )}
    </main>
  );
}

