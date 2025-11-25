"use client";

import Link from "next/link";
import type { Product } from "@/types/db";

export default function ProductCard({ product }: { product: Product }) {
  if (!product) return null;

  const image =
    product.images && product.images.trim() !== ""
      ? product.images
      : "/placeholder-product.png";

  const isOutOfStock = product.stock_qty <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-lg border bg-white/80 p-3 shadow-sm"
    >
      <div className="relative w-full">
        {/* Sold Out badge */}
        {isOutOfStock && (
          <span className="absolute right-2 top-2 rounded-full bg-black/80 px-2 py-1 text-xs font-medium text-white">
            Sold Out
          </span>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={product.name}
          className="aspect-[3/4] w-full rounded mb-2 object-cover"
        />
      </div>

      <h3 className="line-clamp-1 text-sm font-medium">{product.name}</h3>

      <p className="text-neutral-800 font-semibold">
        ₹{product.price_inr.toLocaleString("en-IN")}
      </p>

      {/* Stock status */}
      <p className="mt-1 text-xs">
        {isOutOfStock ? (
          <span className="font-medium text-red-600">Currently sold out</span>
        ) : product.stock_qty <= 3 ? (
          <span className="font-medium text-amber-600">
            Only {product.stock_qty} left
          </span>
        ) : (
          <span className="text-green-700">In stock</span>
        )}
      </p>
    </Link>
  );
}

