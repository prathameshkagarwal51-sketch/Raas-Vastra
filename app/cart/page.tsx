"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  fetchCartItemsWithProducts,
  placeOrder,
  updateCartItemQuantity,
} from "@/lib/cart";
import { getSupabaseClient } from "@/lib/supabaseClient";

type CartItemWithProduct = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price_inr: number;
    images?: string | null;
    stock_qty: number;
  };
};

type ProfileRow = {
  full_name: string | null;
  phone: string | null;
  shipping_address: string | null;
};

export default function CartPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Load cart
  useEffect(() => {
    setLoading(true);
    fetchCartItemsWithProducts()
      .then((res) => {
        setItems(res.items as CartItemWithProduct[]);
        setTotal(res.total);
        setIsLoggedIn(res.isLoggedIn);
      })
      .catch((err) => {
        console.error("Error loading cart:", err);
        setMessage("Failed to load cart.");
      })
      .finally(() => setLoading(false));
  }, []);

  // Load profile for address summary
  useEffect(() => {
    async function loadProfile() {
      try {
        setProfileLoading(true);
        const supabase = getSupabaseClient();
        const { data: userData } = await supabase.auth.getUser();
        const user = userData?.user;
        if (!user) {
          setProfile(null);
          return;
        }

        const { data: profileRow, error } = await supabase
          .from("profiles")
          .select("full_name, phone, shipping_address")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Error loading profile for cart:", error);
          setProfile(null);
        } else {
          setProfile({
            full_name: profileRow?.full_name ?? null,
            phone: profileRow?.phone ?? null,
            shipping_address: profileRow?.shipping_address ?? null,
          });
        }
      } catch (e) {
        console.error("Profile load error:", e);
        setProfile(null);
      } finally {
        setProfileLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function refreshCart() {
    try {
      const res = await fetchCartItemsWithProducts();
      setItems(res.items as CartItemWithProduct[]);
      setTotal(res.total);
      setIsLoggedIn(res.isLoggedIn);
    } catch (e) {
      console.error("Error refreshing cart:", e);
    }
  }

  async function handleQuantityChange(
    cartItemId: string,
    currentQty: number,
    delta: number
  ) {
    const newQty = currentQty + delta;
    try {
      await updateCartItemQuantity(cartItemId, newQty);
      await refreshCart();
    } catch (e) {
      console.error("Update quantity error:", e);
      setMessage("Failed to update quantity.");
    }
  }

  async function handlePlaceOrder() {
    try {
      setPlacing(true);
      setMessage(null);
      const res = await placeOrder();
      // Redirect to order confirmation page with amount
      router.push(`/order-confirmed?amount=${res.total}`);
    } catch (err: any) {
      if (err?.code === "NOT_LOGGED_IN") {
        setMessage("Please log in to place an order.");
      } else if (err?.code === "EMPTY_CART") {
        setMessage("Your cart is empty.");
      } else if (err?.code === "OUT_OF_STOCK") {
        setMessage(err.message || "One of the items is out of stock.");
      } else {
        console.error("Place order error:", err);
        setMessage("Failed to place order.");
      }
    } finally {
      setPlacing(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">Your Cart</h1>
        <p className="mt-2">Loading cart...</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight mb-2">
          Your Cart
        </h1>
        <p className="mb-2">Please log in to view your cart.</p>
        <Link
          href="/auth/login?redirect=/cart"
          className="text-sm underline"
        >
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Your Cart</h1>

      {message && (
        <p className="text-sm text-blue-600 border border-blue-100 bg-blue-50 px-3 py-2 rounded">
          {message}
        </p>
      )}

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed px-4 py-6 text-sm text-neutral-600">
          Your cart is empty.
          <br />
          <Link href="/products" className="mt-1 inline-block text-xs underline">
            Browse sarees
          </Link>
        </div>
      ) : (
        <>
          {/* Items list */}
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex gap-3 rounded-lg border bg-white p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    item.product.images ||
                    "https://via.placeholder.com/80x100?text=Saree"
                  }
                  alt={item.product.name}
                  className="h-24 w-20 rounded object-cover"
                />
                <div className="flex-1 space-y-1 text-sm">
                  <div className="font-medium">{item.product.name}</div>
                  <div className="text-xs text-neutral-500">
                    Price: ₹{item.product.price_inr.toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-neutral-500">
                    Subtotal: ₹
                    {(item.product.price_inr * item.quantity).toLocaleString(
                      "en-IN"
                    )}
                  </div>
                  {item.product.stock_qty <= 0 && (
                    <div className="text-xs text-red-600">
                      This item is currently out of stock.
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end justify-between">
                  <div className="inline-flex items-center gap-2 text-xs">
                    <button
                      onClick={() =>
                        handleQuantityChange(item.id, item.quantity, -1)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full border text-sm"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        handleQuantityChange(item.id, item.quantity, +1)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full border text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Address + summary */}
          <div className="mt-4 space-y-3 rounded-2xl border bg-white/80 p-4 text-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold">Delivery details</p>
                {profileLoading ? (
                  <p className="text-xs text-neutral-500">
                    Loading your address…
                  </p>
                ) : profile && (profile.shipping_address || profile.phone) ? (
                  <>
                    {profile.full_name && (
                      <p className="text-xs text-neutral-700">
                        {profile.full_name}
                      </p>
                    )}
                    {profile.shipping_address && (
                      <p className="whitespace-pre-line text-xs text-neutral-700">
                        {profile.shipping_address}
                      </p>
                    )}
                    {profile.phone && (
                      <p className="text-xs text-neutral-700">
                        Phone: {profile.phone}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-neutral-600">
                    No delivery address saved yet. Please update your profile.
                  </p>
                )}
                <Link
                  href="/account"
                  className="mt-1 inline-block text-[11px] underline"
                >
                  Edit profile & address
                </Link>
              </div>

              <div className="space-y-1 text-right">
                <p className="text-sm font-semibold">
                  Total: ₹{total.toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-neutral-500">
                  Payment mode: Cash on Delivery (COD)
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-neutral-500">
                By placing this order, you agree that our team may contact you
                on WhatsApp or phone for confirmation and delivery updates.
              </p>
              <button
                onClick={handlePlaceOrder}
                disabled={placing}
                className="inline-flex items-center justify-center rounded-full border border-black bg-black px-5 py-2 text-xs font-medium text-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600"
              >
                {placing ? "Placing your order…" : "Place order (COD)"}
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

