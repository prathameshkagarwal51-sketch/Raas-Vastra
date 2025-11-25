"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
          Raas Vastra
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          About Raas Vastra
        </h1>
        <p className="text-sm text-neutral-600">
          A saree label inspired by Raslila — where devotion, colour and movement come together.
        </p>
      </header>

      <section className="space-y-3 text-sm text-neutral-700">
        <p>
          Raas Vastra was born from a simple thought: a saree should feel like a blessing,
          not just a purchase. We focus on Kanchi handloom and Kachi silk sarees, working
          directly with weavers and trusted sources so each piece carries a story of heritage,
          patience and devotion.
        </p>
        <p>
          Every saree is handpicked, checking for weaving quality, colour balance and how it
          drapes in real life — not just in photos. Our goal is to bring you pieces that feel
          worthy of your pujas, festivals and the quiet special days in between.
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border bg-white/70 p-4 text-sm text-neutral-700">
        <h2 className="text-base font-semibold">What we care about</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Respect for the artisans behind every weave</li>
          <li>Honest curation — limited, thoughtful pieces instead of endless catalogues</li>
          <li>Clear communication via WhatsApp for sizing, styling and delivery</li>
        </ul>
      </section>

      <section className="rounded-2xl border bg-white/60 p-4 text-xs text-neutral-600">
        <p>
          For any questions or help choosing a saree, you can always{" "}
          <Link href="/contact" className="underline">
            contact us
          </Link>{" "}
          on WhatsApp or email. We’re happy to guide you.
        </p>
      </section>
    </main>
  );
}

