"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { useCart } from "./CartContext";

export default function Navbar() {
  const supabase = getSupabaseClient();
  const { count } = useCart();
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [profileName, setProfileName] = useState<string | null>(null);

  // Load auth user
  useEffect(() => {
    supabase.auth.getUser().then((res) => setUser(res.data?.user ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      try {
        listener?.subscription?.unsubscribe?.();
      } catch {
        // ignore
      }
    };
  }, [supabase]);

  // Load profile name
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setProfileName(null);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error loading profile in navbar:", error);
        setProfileName(null);
      } else {
        setProfileName(profile?.full_name || null);
      }
    };

    loadProfile();
  }, [user, supabase]);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfileName(null);
  }

  const greeting =
    profileName?.split(" ")?.[0] ||
    user?.email?.split("@")?.[0] ||
    (user ? "there" : "");

  return (
    <header className="w-full border-b bg-white/70 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* LEFT: Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-amber-50 to-emerald-50 text-[10px] font-semibold tracking-wide">
            RAAS
          </div>
          <div>
            <div className="text-lg font-serif tracking-wide">
              Raas Vastra
            </div>
            <div className="text-xs text-gray-500 -mt-0.5">
              Where tradition dances
            </div>
          </div>
        </Link>

        {/* CENTER: desktop nav */}
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/about" className="hover:text-rose-700">
            About Us
          </Link>
          <Link href="/products" className="hover:text-rose-700">
            Products
          </Link>
          <Link href="/contact" className="hover:text-rose-700">
            Contact Us
          </Link>
        </nav>

        {/* RIGHT */}
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden text-gray-700 sm:inline">
                Hi, {greeting}
              </span>
              <button
                onClick={handleLogout}
                className="hidden rounded border bg-gray-800 px-3 py-1 text-xs text-white hover:bg-gray-900 sm:inline-block"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="hidden rounded px-3 py-2 hover:bg-gray-50 sm:inline-block"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="hidden rounded px-3 py-2 hover:bg-gray-50 sm:inline-block"
              >
                Sign up
              </Link>
            </>
          )}

          {/* Cart on desktop */}
          <Link
            href="/cart"
            className="hidden items-center gap-1 rounded px-2 py-1 text-xs hover:bg-gray-50 sm:inline-flex"
          >
            🛒 Cart
            {typeof count === "number" && count > 0 && (
              <span className="text-[11px] text-rose-600">
                ({count})
              </span>
            )}
          </Link>

          {/* Menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs hover:bg-gray-50"
            aria-label="Open menu"
          >
            ☰
          </button>

          {menuOpen && (
            <div className="absolute right-4 top-14 mt-1 w-48 rounded-md border bg-white text-sm shadow-lg">
              {user ? (
                <>
                  <div className="border-b px-3 py-2 text-xs text-gray-500">
                    Signed in as{" "}
                    <span className="font-medium">
                      {profileName || user.email}
                    </span>
                  </div>
                  <Link
                    href="/account"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    👤 My Profile
                  </Link>
                  <Link
                    href="/account/orders"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    📦 My Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    ❤️ Wishlist
                  </Link>
                  <Link
                    href="/cart"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    🛒 Cart{" "}
                    {typeof count === "number" && count > 0 && (
                      <span className="ml-1 text-xs text-rose-600">
                        ({count})
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/contact"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    📞 Contact Us
                  </Link>
                  <button
                    type="button"
                    className="block w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-gray-50"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign up
                  </Link>
                  <Link
                    href="/products"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    Browse Sarees
                  </Link>
                  <Link
                    href="/contact"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    📞 Contact Us
                  </Link>
                  <Link
                    href="/cart"
                    className="block px-3 py-2 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    🛒 Cart
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

