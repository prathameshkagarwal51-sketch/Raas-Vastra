"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function OrderConfirmedPage() {
  const searchParams = useSearchParams();
  const amount = searchParams.get("amount");

  const formattedAmount = amount
    ? `₹${Number(amount).toLocaleString("en-IN")}`
    : null;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 text-center">
      <div className="mx-auto h-14 w-14 rounded-full border border-green-200 bg-green-50 flex items-center justify-center text-2xl">
        ✅
      </div>

      <h1 className="text-2xl font-semibold tracking-tight">
        Order placed successfully
      </h1>

      <p className="text-sm text-neutral-700">
        Thank you for choosing{" "}
        <span className="font-medium">Raas Vastra</span>. Your saree will now
        be prepared with care and we’ll keep you updated about the status.
      </p>

      {formattedAmount && (
        <p className="text-sm font-medium text-neutral-800">
          Order amount: {formattedAmount}
        </p>
      )}

      <div className="mx-auto mt-2 flex flex-wrap items-center justify-center gap-3 text-xs">
        <Link
          href="/account/orders"
          className="inline-flex items-center justify-center rounded-full border px-4 py-2 hover:bg-gray-50"
        >
          📦 View my orders
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-full border px-4 py-2 hover:bg-gray-50"
        >
          🛍 Continue shopping
        </Link>
      </div>

      <div className="mt-4 space-y-1 text-xs text-neutral-500">
        <p>
          You’ll receive WhatsApp or email updates once your order is confirmed
          and when it is shipped.
        </p>
        <p>
          For any urgent queries, you can{" "}
          <a
            href="https://wa.me/917569171189"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            contact us on WhatsApp
          </a>{" "}
          with your Order ID from the{" "}
          <Link href="/account/orders" className="underline">
            My Orders
          </Link>{" "}
          page.
        </p>
      </div>
    </main>
  );
}

