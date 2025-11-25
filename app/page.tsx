"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { Product } from "@/types/db";
import ProductCard from "@/components/ProductCard";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseClient();

    setLoading(true);
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .limit(8)
      .then(({ data, error }) => {
        if (error) {
          console.error("Error fetching homepage products:", error);
          setProducts([]);
        } else {
          setProducts((data as Product[]) || []);
        }
        setLoading(false);
      });
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8">
      {/* HERO */}
      <section className="flex flex-col gap-6 rounded-3xl border bg-gradient-to-br from-rose-50 via-amber-50 to-white px-6 py-8 sm:px-8 sm:py-10 lg:flex-row lg:items-center lg:gap-10">
        <div className="flex-1 space-y-3">
          <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">
            Raas Vastra
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Handpicked sarees where{" "}
            <span className="underline decoration-rose-300 underline-offset-4">
              devotion
            </span>{" "}
            meets drape.
          </h1>
          <p className="max-w-xl text-sm text-neutral-700">
            Curated Kanchi handloom and Kachi silk sarees, chosen one by one.
            Limited pieces, meant for your pujas, festivals and quiet blessings.
          </p>

          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-full border border-black bg-black px-5 py-2 text-xs font-medium text-white hover:bg-white hover:text-black"
            >
              Shop sarees
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-full border px-5 py-2 text-xs font-medium hover:bg-white/70"
            >
              About Raas Vastra
            </Link>
          </div>

          <p className="mt-2 text-[11px] text-neutral-500">
            For bulk / boutique enquiries:{" "}
            <a
              href="mailto:raasvastra24@gmail.com"
              className="underline"
            >
              raasvastra24@gmail.com
            </a>
          </p>
        </div>

        <div className="mt-4 flex flex-1 justify-center lg:mt-0">
          <div className="relative h-64 w-44 overflow-hidden rounded-3xl border bg-white shadow-sm sm:h-72 sm:w-48">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#fecaca,_transparent_55%),_radial-gradient(circle_at_bottom,_#fff7ed,_transparent_55%)]" />
            <div className="relative flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
                Kanchi · Silk
              </p>
              <p className="text-sm font-semibold text-neutral-800">
                Raslila-inspired curation,
                <br />
                one saree at a time.
              </p>
              <p className="text-[11px] text-neutral-500">
                Each piece is checked for weave, colour and drape before it
                reaches you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY SECTION */}
      <section className="grid gap-4 rounded-3xl border bg-white/80 p-5 text-sm text-neutral-800 sm:grid-cols-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Curated, not crowded
          </p>
          <p className="text-sm">
            Limited sarees, each hand-selected instead of endless catalogue
            scrolling.
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Real weave focus
          </p>
          <p className="text-sm">
            We pay attention to fabric, finish and fall so it feels good on
            your skin and in photos.
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Personal support
          </p>
          <p className="text-sm">
            Have a doubt? Message us on WhatsApp for styling, colour and
            blouse pairing help.
          </p>
        </div>
      </section>

      {/* FEATURED SAREES */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Featured sarees
            </h2>
            <p className="text-xs text-neutral-600">
              A glimpse of what is currently live. More inside the collection.
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs underline hover:text-rose-700"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-600">Loading sarees…</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-neutral-500">
            No sarees are live yet. Once you add products in admin, they’ll
            appear here.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* CONTACT CTA */}
      <section className="mt-4 rounded-3xl border bg-white/90 p-4 text-xs text-neutral-700 sm:flex sm:items-center sm:justify-between">
        <p>
          Need help choosing a saree or tracking an order? We’re available on
          WhatsApp and email.
        </p>
        <div className="mt-2 flex flex-wrap gap-2 sm:mt-0 sm:justify-end">
          <a
            href="https://wa.me/917569171189"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full border px-4 py-1.5 hover:bg-neutral-50"
          >
            WhatsApp us
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full border px-4 py-1.5 hover:bg-neutral-50"
          >
            Contact page
          </Link>
        </div>
      </section>
    </main>
  );
}

