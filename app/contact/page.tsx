"use client";

import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
          Raas Vastra
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Contact Us
        </h1>
        <p className="text-sm text-neutral-600">
          Have a question about a saree, sizing, shipping or bulk orders? We’re happy to help.
        </p>
      </header>

      <section className="space-y-3 rounded-2xl border bg-white/80 p-4 text-sm text-neutral-700">
        <h2 className="text-base font-semibold">Retail Enquiries</h2>
        <p className="text-xs text-neutral-600">
          For order-related questions, styling help or tracking updates:
        </p>
        <ul className="space-y-1 text-sm">
          <li>
            WhatsApp (Retail):{" "}
            <a
              href="https://wa.me/917569171189"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              +91 75691 71189
            </a>
          </li>
          <li>
            Instagram DM:{" "}
            <a
              href="https://www.instagram.com/raas_vastra_/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              @raas_vastra_
            </a>
          </li>
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl border bg-white/80 p-4 text-sm text-neutral-700">
        <h2 className="text-base font-semibold">Bulk / Wholesale</h2>
        <p className="text-xs text-neutral-600">
          For boutique, reseller or bulk/wholesale enquiries:
        </p>
        <p>
          Email (Bulk / Wholesale):{" "}
          <a
            href="mailto:raasvastra24@gmail.com"
            className="underline"
          >
            raasvastra24@gmail.com
          </a>
        </p>
        <p className="text-xs text-neutral-500">
          Please mention your store name (if any), city, and approximate quantity or budget.
        </p>
      </section>

      <section className="rounded-2xl border bg-white/60 p-4 text-xs text-neutral-600">
        <p>
          Usual response time: within 24 hours on WhatsApp and 1–2 working days on email.
        </p>
        <p className="mt-1">
          You can also track your online orders from{" "}
          <Link href="/account/orders" className="underline">
            My Orders
          </Link>
          .
        </p>
      </section>
    </main>
  );
}

