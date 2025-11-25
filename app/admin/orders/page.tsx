"use client";

import { useEffect, useState } from "react";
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
  user_id: string;
  total_inr: number;
  status: string;
  items: OrderItem[];
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  shipping_address: string | null;
  loyalty_points_awarded: number | null;
  thankyou_message: string | null;
  created_at: string | null;
};

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const supabase = getSupabaseClient();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const [statusDrafts, setStatusDrafts] = useState<Record<string, string>>({});
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      setError(null);

      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;

      if (!user) {
        setError("You must be logged in to view admin orders.");
        setLoading(false);
        return;
      }

      const { data, error: ordersError } = await supabase
        .from("orders")
        .select(
          "id, user_id, total_inr, status, items, customer_name, customer_email, customer_phone, shipping_address, loyalty_points_awarded, thankyou_message, created_at"
        )
        .order("created_at", { ascending: false });

      if (ordersError) {
        console.error(ordersError);
        setError("Could not load orders.");
      } else if (data) {
        const casted = data as unknown as OrderRow[];
        setOrders(casted);

        const initial: Record<string, string> = {};
        casted.forEach((o) => {
          initial[o.id] = o.status;
        });
        setStatusDrafts(initial);
      }

      setLoading(false);
    };

    loadOrders();
  }, [supabase]);

  function formatDate(dateStr: string | null) {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleString();
  }

  function formatINR(amount: number) {
    return `₹${amount.toLocaleString("en-IN")}`;
  }

  // Build WhatsApp-safe customer phone number
  function buildCustomerWhatsAppUrl(order: OrderRow) {
    if (!order.customer_phone) return null;

    // Strip non-digits
    const raw = order.customer_phone.replace(/\D/g, "");
    if (!raw) return null;

    let num = raw;

    // If 10-digit Indian mobile, prefix 91
    if (num.length === 10) {
      num = "91" + num;
    } else if (num.length === 11 && num.startsWith("0")) {
      // 0 + 10 digits
      num = "91" + num.slice(1);
    } else if (!num.startsWith("91") && num.length <= 12) {
      // fallback: prefix 91 if looks like Indian number
      num = "91" + num;
    }

    const text = buildOrderConfirmationText(order);
    const url = `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
    return url;
  }

  // Initial confirmation (already there)
  function buildOrderConfirmationText(order: OrderRow) {
    const name = order.customer_name || "customer";
    const itemsList =
      order.items?.length
        ? order.items
            .map((i) => {
              const skuPart = i.sku ? `[${i.sku}] ` : "";
              return `• ${skuPart}${i.name} (qty: ${i.quantity}, ${formatINR(
                i.price_inr * i.quantity
              )})`;
            })
            .join("\n")
        : "• (items not available)";

    const address = order.shipping_address || "(address not saved)";
    const baseText = `Dear ${name},

Thank you for choosing Raas Vastra 🌸
Your order (ID: ${order.id}) has been received.

Items:
${itemsList}

Total: ${formatINR(order.total_inr)}
Shipping to:
${address}

We will update you once your saree is packed and dispatched.
With love,
Raas Vastra`;

    return baseText;
  }

  // Status update message (for after you change status)
  function buildStatusUpdateText(order: OrderRow) {
    const name = order.customer_name || "customer";
    const status = order.status;
    let line = "";

    if (status === "confirmed") {
      line =
        "Your order has been confirmed and will now be prepared for dispatch.";
    } else if (status === "processing") {
      line = "Your order is being packed and prepared for shipment.";
    } else if (status === "shipped") {
      line = "Your order has been shipped and is on its way to you.";
    } else if (status === "delivered") {
      line =
        "Your order has been delivered. We hope you love your saree 🤍";
    } else if (status === "cancelled") {
      line =
        "Your order has been cancelled. If this was not intended, please contact us.";
    } else {
      line = "Your order status has been updated.";
    }

    const baseText = `Dear ${name},

${line}

Order ID: ${order.id}
Amount: ${formatINR(order.total_inr)}

With love,
Raas Vastra`;

    return baseText;
  }

  async function handleCopyConfirmation(order: OrderRow) {
    const text = buildOrderConfirmationText(order);
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("WhatsApp confirmation message copied!");
      setTimeout(() => setCopyMessage(null), 2000);
    } catch (e) {
      console.error(e);
      setCopyMessage("Could not copy. Please copy manually.");
      setTimeout(() => setCopyMessage(null), 2000);
    }
  }

  async function handleCopyStatusUpdate(order: OrderRow) {
    const text = buildStatusUpdateText(order);
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("Status update message copied!");
      setTimeout(() => setCopyMessage(null), 2000);
    } catch (e) {
      console.error(e);
      setCopyMessage("Could not copy. Please copy manually.");
      setTimeout(() => setCopyMessage(null), 2000);
    }
  }

  async function handleStatusUpdate(orderId: string, newStatus: string) {
    setError(null);
    setUpdatingStatusId(orderId);

    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (error) {
      console.error(error);
      setError("Could not update order status.");
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }

    setUpdatingStatusId(null);
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <h1 className="text-2xl font-semibold mb-2">Admin · Orders</h1>
      <p className="text-sm text-gray-600 mb-4">
        Internal view only. See all orders, update status and generate WhatsApp
        messages.
      </p>

      {error && (
        <div className="text-sm text-red-600 border border-red-200 p-2 rounded mb-3">
          {error}
        </div>
      )}
      {copyMessage && (
        <div className="text-sm text-emerald-700 border border-emerald-200 p-2 rounded mb-3">
          {copyMessage}
        </div>
      )}

      {loading ? (
        <div>Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="text-sm text-gray-500">No orders yet.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const customerWhatsAppUrl = buildCustomerWhatsAppUrl(order);

            return (
              <div
                key={order.id}
                className="border rounded-lg p-3 sm:p-4 text-sm space-y-2 bg-white"
              >
                {/* Header: Customer + total + date */}
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <div className="font-semibold">
                      {order.customer_name || "Unknown customer"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {order.customer_email || "No email"} ·{" "}
                      {order.customer_phone || "No phone"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {formatINR(order.total_inr)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(order.created_at)}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      ID: {order.id}
                    </div>
                  </div>
                </div>

                {/* STATUS CONTROL */}
                <div className="mt-2 text-xs flex flex-wrap items-center gap-2">
                  <span className="font-medium">Status:</span>
                  <select
                    className="border rounded px-2 py-1 text-xs"
                    value={statusDrafts[order.id] ?? order.status}
                    onChange={(e) =>
                      setStatusDrafts((prev) => ({
                        ...prev,
                        [order.id]: e.target.value,
                      }))
                    }
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      handleStatusUpdate(
                        order.id,
                        statusDrafts[order.id] ?? order.status
                      )
                    }
                    disabled={updatingStatusId === order.id}
                    className="px-2 py-1 border rounded text-[11px] hover:bg-gray-50"
                  >
                    {updatingStatusId === order.id ? "Saving…" : "Update"}
                  </button>
                  <span className="text-[11px] text-gray-500">
                    Current: {order.status}
                  </span>
                </div>

                {/* ITEMS */}
                <div className="text-xs text-gray-600">
                  <div className="font-medium mt-2 mb-1">Items:</div>
                  <ul className="list-disc pl-4 space-y-0.5">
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
                      <li>(no items data)</li>
                    )}
                  </ul>
                </div>

                {/* ADDRESS + POINTS */}
                <div className="text-xs text-gray-600 mt-2">
                  <div className="font-medium mb-1">Shipping address:</div>
                  <div className="whitespace-pre-line">
                    {order.shipping_address || "(not provided)"}
                  </div>
                </div>

                {order.loyalty_points_awarded != null && (
                  <div className="text-xs text-gray-600 mt-1">
                    Loyalty points:{" "}
                    <span className="font-semibold">
                      {order.loyalty_points_awarded}
                    </span>
                  </div>
                )}

                {/* ACTION BUTTONS */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    onClick={() => handleCopyConfirmation(order)}
                    className="px-3 py-1.5 rounded border text-xs hover:bg-gray-50"
                  >
                    Copy order confirmation
                  </button>
                  <button
                    onClick={() => handleCopyStatusUpdate(order)}
                    className="px-3 py-1.5 rounded border text-xs hover:bg-gray-50"
                  >
                    Copy status update
                  </button>

                  {customerWhatsAppUrl && (
                    <a
                      href={customerWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded border border-green-600 bg-green-50 text-xs text-green-700 hover:bg-green-100"
                    >
                      Open in WhatsApp
                    </a>
                  )}

                  {order.thankyou_message && (
                    <details className="text-xs">
                      <summary className="cursor-pointer select-none">
                        View card message
                      </summary>
                      <div className="mt-1 text-gray-700">
                        {order.thankyou_message}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

