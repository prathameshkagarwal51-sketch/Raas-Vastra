"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { fetchCartItemsWithProducts, placeOrder } from "@/lib/cart";

type CartItemWithProduct = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price_inr: number;
    images?: string | null;
  };
};

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setErrorMessage(null);

        // 1) Load cart
        const cartRes = await fetchCartItemsWithProducts();
        setItems(cartRes.items as CartItemWithProduct[]);
        setTotal(cartRes.total);
        setIsLoggedIn(cartRes.isLoggedIn);

        // 2) If not logged in or cart empty, no need to load profile
        if (!cartRes.isLoggedIn || cartRes.items.length === 0) {
          setLoading(false);
          return;
        }

        // 3) Load profile to prefill name/phone/address
        const supabase = getSupabaseClient();
        const { data: userData } = await supabase.auth.getUser();
        const user = userData?.user;
        if (!user) {
          setIsLoggedIn(false);
          setLoading(false);
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("full_name, phone, shipping_address")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Error loading profile:", error);
        } else if (profile) {
          setFullName(profile.full_name || "");
          setPhone(profile.phone || "");
          setShippingAddress(profile.shipping_address || "");
        }
      } catch (err) {
        console.error("Error loading checkout data:", err);
        setErrorMessage("Failed to load checkout details.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  async function handlePlaceOrder() {
    try {
      setSaving(true);
      setErrorMessage(null);

      if (!isLoggedIn) {
        setErrorMessage("Please log in to continue.");
        return;
      }

      if (items.length === 0) {
        setErrorMessage("Your cart is empty.");
        return;
      }

      if (!shippingAddress.trim()) {
        setErrorMessage("Please enter your delivery address.");
        return;
      }

      const supabase = getSupabaseClient();
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;

      if (!user) {
        setErrorMessage("Please log in to continue.");
        return;
      }

      // 1) Save profile details (full_name, phone, shipping_address)
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            user_id: user.id,
            full_name: fullName || user.email,
            phone: phone || null,
            shipping_address: shippingAddress,
          },
          { onConflict: "user_id" }
        );

      if (profileError) {
        console.error("Profile save error:", profileError);
        setErrorMessage("Failed to save your details. Please try again.");
        setSaving(false);
        return;
      }

      // 2) Place order (uses profile data inside)
      const res = await placeOrder();

      // 3) Redirect to order-confirmed with total in query
      router.push(`/order-confirmed?total=${res.total}`);
    } catch (err: any) {
      console.error("Checkout placeOrder error:", err);

      if (err?.code === "NOT_LOGGED_IN") {
        setErrorMessage("Please log in to place your order.");
      } else if (err?.code === "EMPTY_CART") {
        setErrorMessage("Your cart is empty.");
      } else if (err?.code === "OUT_OF_STOCK") {
        setErrorMessage(err.message ?? "One or more sarees are out of stock.");
      } else {
        setErrorMessage("Something went wrong while placing your order.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6">
        <p>Loading checkout...</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6 space-y-2">
        <p>You need to log in to complete your order.</p>
        <Link
          href="/auth/login?redirect=/checkout"
          className="text-sm underline"
        >
          Go to Login
        </Link>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6 space-y-2">
        <p>Your cart is empty.</p>
        <Link href="/products" className="text-sm underline">
          Browse sarees
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 grid gap-6 lg:grid-cols-[2fr,1.4fr]">
      {/* Left: Address & Contact */}
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">
          Delivery Details
        </h1>
        <p className="text-sm text-neutral-600">
          Please confirm your contact details and delivery address for this order.
        </p>

        {errorMessage && (
          <p className="text-sm text-red-600">{errorMessage}</p>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Your 10-digit mobile number"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Delivery Address
            </label>
            <textarea
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm min-h-[90px]"
              placeholder="House / Flat, Street, Area, City, Pincode"
            />
          </div>
        </div>

        <p className="text-xs text-neutral-500">
          Cash on Delivery will be available for this order. You’ll receive
          WhatsApp updates once we confirm and ship your saree.
        </p>

        <button
          onClick={handlePlaceOrder}
          disabled={saving}
          className="mt-2 inline-flex w-full items-center justify-center rounded-full border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 bg-black text-white hover:bg-black/90"
        >
          {saving ? "Placing your order..." : "Confirm & Place Order"}
        </button>

        <Link
          href="/cart"
          className="block text-xs text-neutral-500 underline mt-2"
        >
          Back to cart
        </Link>
      </section>

      {/* Right: Order Summary */}
      <aside className="space-y-3 rounded-2xl border bg-white/70 p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Order Summary</h2>
        <ul className="space-y-2 max-h-64 overflow-auto text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-medium">
                  {item.product.name}
                </span>
                <span className="text-xs text-neutral-500">
                  Qty: {item.quantity}
                </span>
              </div>
              <span className="text-sm font-semibold">
                ₹{(item.product.price_inr * item.quantity).toLocaleString(
                  "en-IN"
                )}
              </span>
            </li>
          ))}
        </ul>

        <div className="border-t pt-3 flex items-center justify-between text-sm">
          <span className="text-neutral-700">Total</span>
          <span className="text-base font-semibold">
            ₹{total.toLocaleString("en-IN")}
          </span>
        </div>

        <p className="text-xs text-neutral-500">
          Payment Mode: <span className="font-medium">Cash on Delivery</span>
        </p>
      </aside>
    </main>
  );
}

