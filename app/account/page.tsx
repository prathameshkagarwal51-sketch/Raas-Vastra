"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabaseClient";

type ProfileRow = {
  full_name: string | null;
  phone: string | null;
  shipping_address: string | null;
};

export default function AccountPage() {
  const supabase = getSupabaseClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const [profile, setProfile] = useState<ProfileRow>({
    full_name: "",
    phone: "",
    shipping_address: "",
  });

  const [email, setEmail] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load user + profile
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);

        const { data: userData } = await supabase.auth.getUser();
        const user = userData?.user;

        if (!user) {
          setIsLoggedIn(false);
          setLoading(false);
          return;
        }

        setEmail(user.email ?? null);

        const { data: profileRow, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, phone, shipping_address")
          .eq("user_id", user.id)
          .maybeSingle();

        if (profileError) {
          console.error("Profile load error:", profileError);
        }

        setProfile({
          full_name: profileRow?.full_name ?? "",
          phone: profileRow?.phone ?? "",
          shipping_address: profileRow?.shipping_address ?? "",
        });
      } catch (e) {
        console.error("Account load error:", e);
        setError("Could not load your profile.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [supabase]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    try {
      setSaving(true);

      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;

      if (!user) {
        setIsLoggedIn(false);
        setSaving(false);
        return;
      }

      const payload = {
        user_id: user.id,
        full_name: profile.full_name?.trim() || null,
        phone: profile.phone?.trim() || null,
        shipping_address:
          profile.shipping_address?.trim() || null,
      };

      const { error: upsertError } = await supabase
        .from("profiles")
        .upsert(payload, { onConflict: "user_id" });

      if (upsertError) {
        console.error("Profile save error:", upsertError);
        setError("Could not save your profile. Please try again.");
      } else {
        setMessage("Profile saved successfully ✅");
      }
    } catch (e) {
      console.error("Profile save error:", e);
      setError("Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="mb-3 text-2xl font-semibold tracking-tight">
          My Account
        </h1>
        <p>Loading your account…</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          My Account
        </h1>
        <p>You need to log in to view your account.</p>
        <Link
          href="/auth/login?redirect=/account"
          className="text-sm underline"
        >
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 space-y-4">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">
          Raas Vastra
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          My Account
        </h1>
        <p className="text-sm text-neutral-600">
          Manage your profile and delivery details.
        </p>
      </header>

      {(message || error) && (
        <div className="text-xs">
          {message && (
            <div className="mb-1 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-700">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Profile card */}
      <section className="rounded-2xl border bg-white/80 p-4 text-sm text-neutral-800 shadow-sm">
        <h2 className="mb-3 text-base font-semibold">Profile Details</h2>

        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-neutral-600">
                Full name
              </label>
              <input
                type="text"
                value={profile.full_name ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    full_name: e.target.value,
                  }))
                }
                className="w-full rounded border px-2 py-1.5 text-sm"
                placeholder="Your name"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-neutral-600">
                Phone number
              </label>
              <input
                type="tel"
                value={profile.phone ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    phone: e.target.value,
                  }))
                }
                className="w-full rounded border px-2 py-1.5 text-sm"
                placeholder="WhatsApp / contact number"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-neutral-600">
              Delivery address
            </label>
            <textarea
              value={profile.shipping_address ?? ""}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  shipping_address: e.target.value,
                }))
              }
              className="w-full rounded border px-2 py-2 text-sm"
              rows={3}
              placeholder="Flat / House no, Street, Area, City, Pincode"
            />
            <p className="text-[11px] text-neutral-500">
              This address will be used by default during checkout. You can still confirm it there.
            </p>
          </div>

          {email && (
            <p className="text-[11px] text-neutral-500">
              Email (login): <span className="font-mono">{email}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-2 inline-flex items-center justify-center rounded-full border border-black bg-black px-4 py-2 text-xs font-medium text-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600"
          >
            {saving ? "Saving…" : "Save profile"}
          </button>
        </form>
      </section>

      {/* Quick links */}
      <section className="flex flex-wrap gap-3 text-xs">
        <Link
          href="/account/orders"
          className="inline-flex items-center justify-center rounded-full border px-4 py-2 hover:bg-gray-50"
        >
          📦 View my orders
        </Link>
        <Link
          href="/cart"
          className="inline-flex items-center justify-center rounded-full border px-4 py-2 hover:bg-gray-50"
        >
          🛒 Go to cart
        </Link>
      </section>
    </main>
  );
}

