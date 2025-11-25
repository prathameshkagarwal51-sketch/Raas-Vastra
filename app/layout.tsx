import "./globals.css";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/components/CartContext";

export const metadata = {
  title: "Raas Vastra",
  description: "Raas Vastra - Handpicked sarees inspired by Raslila",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-white">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>

          {/* 🌸 Global Footer */}
          <footer className="mt-8 border-t bg-neutral-50 py-6 text-center text-sm text-neutral-600">
            <p className="font-medium text-neutral-700">Raas Vastra</p>

            <p className="mt-1">Curated Kanchi Handloom & Kachi Silk Sarees</p>

            <div className="mt-3 flex flex-col gap-1 text-xs">
              <a
                href="https://wa.me/917569171189"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-neutral-800"
              >
                WhatsApp (Retail): +91 75691 71189
              </a>

              <a
                href="mailto:raasvastra24@gmail.com"
                className="underline hover:text-neutral-800"
              >
                Email (Bulk / Wholesale): raasvastra24@gmail.com
              </a>

              <a
                href="https://www.instagram.com/raas_vastra_/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-neutral-800"
              >
                Instagram: @raas_vastra_
              </a>
            </div>

            <p className="mt-4 text-[10px] text-neutral-400">
              © {new Date().getFullYear()} Raas Vastra — All Rights Reserved
            </p>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}

