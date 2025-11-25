"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  price_inr: number;
  sku: string | null;
  stock_qty: number;
  is_active: boolean;
};

type Filter = "all" | "active" | "inactive" | "out-of-stock";

export default function AdminProductsPage() {
  const supabase = getSupabaseClient();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;

      if (!user) {
        setError("You must be logged in to view admin products.");
        setLoading(false);
        return;
      }

      const { data, error: prodError } = await supabase
        .from("products")
        .select("id, name, slug, price_inr, sku, stock_qty, is_active")
        .order("name", { ascending: true });

      if (prodError) {
        console.error(prodError);
        setError("Could not load products.");
        setProducts([]);
      } else {
        setProducts((data as unknown as ProductRow[]) || []);
      }

      setLoading(false);
    }

    load();
  }, [supabase]);

  function stockLabel(p: ProductRow) {
    if (p.stock_qty <= 0) return "Out of stock";
    if (p.stock_qty <= 3) return `Low (${p.stock_qty})`;
    return `${p.stock_qty}`;
  }

  function stockClass(p: ProductRow) {
    if (p.stock_qty <= 0) return "text-red-600";
    if (p.stock_qty <= 3) return "text-amber-600";
    return "text-green-700";
  }

  const filteredProducts = products.filter((p) => {
    if (filter === "active") return p.is_active;
    if (filter === "inactive") return !p.is_active;
    if (filter === "out-of-stock") return p.stock_qty <= 0;
    return true;
  });

  async function handleSave(productId: string) {
    setError(null);
    setMessage(null);
    setSavingId(productId);

    const product = products.find((p) => p.id === productId);
    if (!product) {
      setSavingId(null);
      return;
    }

    try {
      const { error } = await supabase
        .from("products")
        .update({
          sku: product.sku?.trim() || null,
          stock_qty: Number(product.stock_qty) || 0,
          is_active: product.is_active,
        })
        .eq("id", productId);

      if (error) {
        console.error(error);
        setError("Could not save product changes.");
      } else {
        setMessage("Changes saved.");
        setTimeout(() => setMessage(null), 2000);
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 space-y-4">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Admin · Products
          </h1>
          <p className="text-sm text-neutral-600">
            Manage SKU, stock quantity and active status of sarees.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-neutral-500">Filter:</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="rounded border px-2 py-1"
          >
            <option value="all">All</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
            <option value="out-of-stock">Out of stock</option>
          </select>
        </div>
      </header>

      {error && (
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {message}
        </div>
      )}

      {loading ? (
        <p>Loading products…</p>
      ) : filteredProducts.length === 0 ? (
        <p className="text-sm text-neutral-500">
          No products match this filter.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="min-w-full border-collapse text-xs">
            <thead className="bg-neutral-50 text-[11px] uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="border-b px-3 py-2 text-left">Name</th>
                <th className="border-b px-3 py-2 text-left">SKU</th>
                <th className="border-b px-3 py-2 text-right">Price</th>
                <th className="border-b px-3 py-2 text-center">Stock</th>
                <th className="border-b px-3 py-2 text-center">Active</th>
                <th className="border-b px-3 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50">
                  <td className="border-b px-3 py-2 align-top">
                    <div className="max-w-[220px]">
                      <div className="line-clamp-2 font-medium text-neutral-800">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        /products/{p.slug}
                      </div>
                    </div>
                  </td>
                  <td className="border-b px-3 py-2 align-top">
                    <input
                      type="text"
                      value={p.sku ?? ""}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((row) =>
                            row.id === p.id
                              ? { ...row, sku: e.target.value }
                              : row
                          )
                        )
                      }
                      className="w-28 rounded border px-1 py-1 text-xs font-mono"
                      placeholder="SKU"
                    />
                  </td>
                  <td className="border-b px-3 py-2 align-top text-right">
                    ₹{p.price_inr.toLocaleString("en-IN")}
                  </td>
                  <td className="border-b px-3 py-2 align-top text-center">
                    <div className="flex flex-col items-center gap-1">
                      <input
                        type="number"
                        value={p.stock_qty}
                        onChange={(e) =>
                          setProducts((prev) =>
                            prev.map((row) =>
                              row.id === p.id
                                ? {
                                    ...row,
                                    stock_qty:
                                      Number(e.target.value) || 0,
                                  }
                                : row
                            )
                          )
                        }
                        className="w-16 rounded border px-1 py-1 text-xs text-center"
                      />
                      <span
                        className={`text-[10px] ${stockClass(p)}`}
                      >
                        {stockLabel(p)}
                      </span>
                    </div>
                  </td>
                  <td className="border-b px-3 py-2 align-top text-center">
                    <input
                      type="checkbox"
                      checked={p.is_active}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((row) =>
                            row.id === p.id
                              ? { ...row, is_active: e.target.checked }
                              : row
                          )
                        )
                      }
                    />
                  </td>
                  <td className="border-b px-3 py-2 align-top text-center">
                    <button
                      onClick={() => handleSave(p.id)}
                      disabled={savingId === p.id}
                      className="rounded-full border px-3 py-1 text-[11px] hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingId === p.id ? "Saving…" : "Save"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

