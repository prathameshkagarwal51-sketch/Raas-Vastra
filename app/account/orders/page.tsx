"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabaseClient";

type OrderItem = {
  product_id: string;
  sku?: string | null;
  name: string;
  price_inr: number;
  quantity: number;
};

type OrderRow = {
  id: string;
  total_inr: number;
  status: string;
  items: OrderItem[];
  created_at: string | null;
  shipping_address: string | null;
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString();
}

function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function statusClass(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "confirmed":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "processing":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "shipped":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "delivered":
      return "bg-green-50 text-green-700 border-green-200";
    case "cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-neutral-50 text-neutral-700 border-neutral-200";
  }
}

function buildTrackWhatsAppUrl(order: OrderRow) {
  const total = formatINR(order.total_inr);
  const msg = `Hello! I would like to track my order.\n\nOrder ID: ${order.id}\nTotal: ${total}\n\nPlease share the latest status.`;
  return `https://wa.me/917569171189?text=${encodeURIComponent(msg)}`;
}

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        setError(null);

        const supabase = getSupabaseClient();

        const { data: userData } = await supabase.auth.getUser();
        const user = userData?.user;

        if (!user) {
          setIsLoggedIn(false);
          setLoading(false);
          return;
        }

        const { data, error: ordersError } = await supabase
          .from("orders")
          .select(
            "id, total_inr, status, items, shipping_address, created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (ordersError) {
          console.error("Orders load error:", ordersError);
          setError("Could not load your orders.");
          setOrders([]);
        } else {
          setOrders((data as unknown as OrderRow[]) || []);
        }
      } catch (e) {
        console.error("Orders load error:", e);
        setError("Could not load your orders.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight mb-3">
          My Orders
        </h1>
        <p>Loading your orders...</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight mb-3">
          My Orders
        </h1>
        <p>You need to log in to view your orders.</p>
        <Link
          href="/auth/login?redirect=/account/orders"
          className="text-sm underline"
        >
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">My Orders</h1>
      <p className="text-sm text-neutral-600">
        View your past orders and current status.
      </p>

      {error && (
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed px-4 py-6 text-sm text-neutral-600">
          You haven’t placed any orders yet.
          <br />
          <Link href="/products" className="mt-1 inline-block text-xs underline">
            Browse sarees
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="space-y-2 rounded-lg border bg-white p-3 text-sm shadow-sm"
            >
              {/* Top row: ID + date + status */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-xs text-neutral-500">
                    Order ID:{" "}
                    <span className="font-mono text-[11px]">
                      {order.id}
                    </span>
                  </p>
                  <p className="text-xs text-neutral-500">
                    Placed on: {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold">
                    {formatINR(order.total_inr)}
                  </p>
                  <span
                    className={`mt-1 inline-flex items-center justify-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClass(
                      order.status
                    )}`}
                  >
                    {STATUS_LABELS[order.status] ?? order.status}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="mt-2 text-xs text-neutral-700">
                <p className="mb-1 font-medium">Items</p>
                <ul className="list-disc space-y-0.5 pl-4">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.sku && (
                          <span className="font-mono text-[11px] mr-1">
                            [{item.sku}]
                          </span>
                        )}
                        {item.name} · qty {item.quantity} ·{" "}
                        {formatINR(item.price_inr * item.quantity)}
                      </li>
                    ))
                  ) : (
                    <li className="text-neutral-400">(no item details)</li>
                  )}
                </ul>
              </div>

              {/* Shipping */}
              <div className="mt-2 text-xs text-neutral-700">
                <p className="mb-1 font-medium">Delivery Address</p>
                <p className="whitespace-pre-line text-neutral-600">
                  {order.shipping_address || "(not available)"}
                </p>
              </div>

              {/* Track Button */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-neutral-500">
                  For any changes or queries about this order, you can contact
                  us on WhatsApp with your Order ID.
                </p>
                <a
                  href={buildTrackWhatsAppUrl(order)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-green-600 bg-green-600 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-green-700"
                >
                  Track your order on WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

