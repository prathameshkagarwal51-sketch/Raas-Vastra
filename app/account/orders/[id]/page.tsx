"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabaseClient";

type OrderItem = {
  name: string;
  price_inr: number;
  quantity: number;
};

type OrderRow = {
  id: string;
  total_inr: number;
  status: string;
  items: OrderItem[];
  shipping_address: string | null;
  created_at: string | null;
};

const STATUS_ORDER = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

export default function OrderTrackPage() {
  const { id } = useParams<{ id: string }>();
  const supabase = getSupabaseClient();
  const router = useRouter();

  const [order, setOrder] = useState<OrderRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        router.push(`/auth/login?redirect=/account/orders/${id}`);
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!error && data) {
        setOrder(data as OrderRow);
      }

      setLoading(false);
    }

    load();
  }, [id, supabase, router]);

  if (loading)
    return (
      <main className="mx-auto max-w-3xl px-4 py-6">Loading order...</main>
    );

  if (!order)
    return (
      <main className="mx-auto max-w-3xl px-4 py-6">
        <p>Order not found.</p>
      </main>
    );

  const currentStep = STATUS_ORDER.indexOf(order.status);

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <h1 className="text-xl font-semibold">Track Order</h1>

      <p className="text-sm">
        Order ID: <span className="font-medium">{order.id}</span>
      </p>

      {/* Timeline */}
      <div className="space-y-2">
        {STATUS_ORDER.map((step, i) => (
          <div key={step} className="flex gap-3 items-center text-sm">
            <div
              className={`w-3 h-3 rounded-full ${
                i <= currentStep ? "bg-green-600" : "bg-gray-300"
              }`}
            ></div>
            <span
              className={
                i <= currentStep ? "font-medium capitalize" : "capitalize"
              }
            >
              {step}
            </span>
          </div>
        ))}
      </div>

      {/* Items */}
      <div className="rounded-lg border p-3 bg-white/80 text-sm">
        <h2 className="font-medium mb-2">Items</h2>
        <ul className="text-xs space-y-1">
          {order.items?.map((item, idx) => (
            <li key={idx}>
              {item.name} × {item.quantity} — ₹
              {item.price_inr * item.quantity}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-semibold">
          Total: ₹{order.total_inr}
        </p>
      </div>

      {/* Shipping */}
      {order.shipping_address && (
        <div className="rounded-lg border p-3 bg-white/80 text-xs">
          <h2 className="font-medium mb-1">Shipping Address</h2>
          <div className="whitespace-pre-line">
            {order.shipping_address}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 text-xs">
        <Link
          href="/account/orders"
          className="rounded-full border px-4 py-2 hover:bg-gray-50"
        >
          View all orders
        </Link>

        <a
          href={`https://wa.me/917569171189?text=Hello%20Raas%20Vastra,%20I%20want%20an%20update%20on%20order%20ID%20${order.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border bg-green-600 text-white px-4 py-2 hover:bg-green-700"
        >
          Track on WhatsApp
        </a>
      </div>
    </main>
  );
}

