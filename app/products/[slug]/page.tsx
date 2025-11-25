"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { addToCart } from "@/lib/cart";
import { addToWishlist, removeFromWishlist, isInWishlist } from "@/lib/wishlist";
import type { Product } from "@/types/db";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [cartQuantity, setCartQuantity] = useState(0);
  const [checkingCart, setCheckingCart] = useState(false);

  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  // Load product
  useEffect(() => {
    if (!slug) return;

    const supabase = getSupabaseClient();

    setLoading(true);
    supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.error("Error fetching product:", error);
          setErrorMessage(error.message ?? "Failed to load product");
        } else if (!data) {
          setErrorMessage("Product not found");
        } else {
          setProduct(data as Product);
          setErrorMessage(null);
        }
        setLoading(false);
      });
  }, [slug]);

  // Load current cart quantity for this product
  useEffect(() => {
    async function loadCartQuantity() {
      if (!product) return;
      setCheckingCart(true);
      try {
        const supabase = getSupabaseClient();
        const { data: userData } = await supabase.auth.getUser();
        const user = userData?.user;
        if (!user) {
          setCartQuantity(0);
          return;
        }

        const { data: existing, error } = await supabase
          .from("cart_items")
          .select("id, quantity")
          .eq("user_id", user.id)
          .eq("product_id", product.id)
          .maybeSingle();

        if (error) {
          console.error("Error loading cart quantity:", error);
          return;
        }

        setCartQuantity(existing?.quantity ?? 0);
      } catch (e) {
        console.error("Error loading cart quantity:", e);
      } finally {
        setCheckingCart(false);
      }
    }

    loadCartQuantity();
  }, [product]);

  // Load wishlist status
  useEffect(() => {
    async function loadWishlistStatus() {
      if (!product) return;
      try {
        const status = await isInWishlist(product.id);
        setInWishlist(status);
      } catch (e) {
        console.error("Wishlist status error:", e);
      }
    }
    loadWishlistStatus();
  }, [product]);

  const isOutOfStock = !!product && product.stock_qty <= 0;

  // First add to cart
  async function handleAddFirstToCart() {
    if (!product) return;
    if (isOutOfStock) {
      setMessage("This saree is currently sold out.");
      return;
    }

    try {
      setAdding(true);
      setMessage(null);
      await addToCart(product.id);
      setCartQuantity((q) => q + 1);
      setMessage("Added to cart ✔");
    } catch (err: any) {
      if (err?.code === "NOT_LOGGED_IN") {
        router.push(`/auth/login?redirect=/products/${product.slug}`);
      } else {
        console.error(err);
        setMessage("Failed to add to cart.");
      }
    } finally {
      setAdding(false);
    }
  }

  // + button
  async function handleIncrement() {
    if (!product || isOutOfStock) return;

    try {
      setAdding(true);
      await addToCart(product.id);
      setCartQuantity((q) => q + 1);
    } catch (err: any) {
      if (err?.code === "NOT_LOGGED_IN") {
        router.push(`/auth/login?redirect=/products/${product.slug}`);
      } else {
        console.error(err);
        setMessage("Failed to update cart.");
      }
    } finally {
      setAdding(false);
    }
  }

  // - button
  async function handleDecrement() {
    if (!product) return;

    try {
      setAdding(true);
      const supabase = getSupabaseClient();
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) {
        router.push(`/auth/login?redirect=/products/${product.slug}`);
        return;
      }

      const { data: existing, error } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching cart item:", error);
        setMessage("Failed to update cart.");
        return;
      }

      if (!existing) {
        setCartQuantity(0);
        return;
      }

      const newQty = (existing.quantity || 0) - 1;

      if (newQty <= 0) {
        const { error: delError } = await supabase
          .from("cart_items")
          .delete()
          .eq("id", existing.id);
        if (delError) {
          console.error("Error removing from cart:", delError);
          setMessage("Failed to update cart.");
          return;
        }
        setCartQuantity(0);
      } else {
        const { error: updError } = await supabase
          .from("cart_items")
          .update({ quantity: newQty })
          .eq("id", existing.id);
        if (updError) {
          console.error("Error updating cart quantity:", updError);
          setMessage("Failed to update cart.");
          return;
        }
        setCartQuantity(newQty);
      }
    } catch (e) {
      console.error("Decrement error:", e);
      setMessage("Failed to update cart.");
    } finally {
      setAdding(false);
    }
  }

  async function handleToggleWishlist() {
    if (!product) return;

    try {
      setWishlistLoading(true);
      if (inWishlist) {
        await removeFromWishlist(product.id);
        setInWishlist(false);
      } else {
        await addToWishlist(product.id);
        setInWishlist(true);
      }
    } catch (err: any) {
      if (err?.code === "NOT_LOGGED_IN") {
        router.push(`/auth/login?redirect=/products/${product.slug}`);
      } else {
        console.error("Wishlist toggle error:", err);
        setMessage("Failed to update wishlist.");
      }
    } finally {
      setWishlistLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6">
        <p>Loading product...</p>
      </main>
    );
  }

  if (errorMessage || !product) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6">
        <p className="text-red-600 text-sm">
          Error: {errorMessage ?? "Product not found"}
        </p>
        <Link href="/products" className="mt-2 inline-block text-sm underline">
          Back to products
        </Link>
      </main>
    );
  }

  const image =
    product.images && product.images.trim() !== ""
      ? product.images
      : "https://via.placeholder.com/600x800.png?text=Raas+Vastra";

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 space-y-4">
      {/* Breadcrumb / back link */}
      <div className="text-xs text-neutral-500 flex items-center gap-1">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:underline">
          Products
        </Link>
        <span>/</span>
        <span className="text-neutral-700 line-clamp-1">
          {product.name}
        </span>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
        {/* Image */}
        <div className="w-full lg:w-1/2">
          <div className="overflow-hidden rounded-2xl border bg-neutral-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={product.name}
              className="aspect-[3/4] w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </div>
        </div>

        {/* Details */}
        <section className="flex w-full flex-1 flex-col gap-4 lg:w-1/2">
          <header className="space-y-2 border-b pb-3">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
              Raas Vastra
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-center justify-between gap-4">
              <p className="text-xl font-bold">
                ₹{product.price_inr.toLocaleString("en-IN")}
              </p>

              {/* Stock status */}
              <p className="text-xs">
                {isOutOfStock ? (
                  <span className="rounded-full bg-red-50 px-3 py-1 text-red-600 font-medium">
                    Sold Out
                  </span>
                ) : product.stock_qty <= 3 ? (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700 font-medium">
                    Only {product.stock_qty} left
                  </span>
                ) : (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-green-700 font-medium">
                    In stock
                  </span>
                )}
              </p>
            </div>

            {product.sku && (
              <p className="text-xs text-neutral-500">
                SKU:{" "}
                <span className="font-mono tracking-wide">{product.sku}</span>
              </p>
            )}
          </header>

          {product.description && (
            <div className="text-sm leading-relaxed text-neutral-700 space-y-1">
              <p>{product.description}</p>
            </div>
          )}

          {/* CTA area */}
          <div className="mt-2 space-y-2">
            {isOutOfStock ? (
              <button
                disabled
                className="inline-flex w-full items-center justify-center rounded-full border border-gray-300 bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 cursor-not-allowed"
              >
                Sold Out
              </button>
            ) : cartQuantity > 0 ? (
              <div className="inline-flex w-full items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2">
                  <button
                    onClick={handleDecrement}
                    disabled={adding || checkingCart}
                    className="flex h-8 w-8 items-center justify-center rounded-full border text-sm disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    -
                  </button>
                  <span className="text-sm font-medium">
                    {cartQuantity} in cart
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={adding || checkingCart}
                    className="flex h-8 w-8 items-center justify-center rounded-full border text-sm disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    +
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleAddFirstToCart}
                disabled={adding || checkingCart}
                className="inline-flex w-full items-center justify-center rounded-full border px-5 py-2.5 text-sm font-medium transition border-black bg-black text-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600"

              >
                {adding ? "Adding..." : "Add to Cart"}
              </button>
            )}

            <button
              onClick={handleToggleWishlist}
              disabled={wishlistLoading}
              className="inline-flex w-full items-center justify-center rounded-full border px-5 py-2 text-xs font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-100"
            >
              {wishlistLoading
                ? "Updating wishlist..."
                : inWishlist
                ? "♥ In your wishlist"
                : "♡ Save to wishlist"}
            </button>

            <p className="text-xs text-neutral-500">
              Cash on Delivery will be available at checkout. You’ll receive
              WhatsApp updates once your order is confirmed.
            </p>

            {message && (
              <p className="text-xs text-green-600 mt-1">{message}</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

