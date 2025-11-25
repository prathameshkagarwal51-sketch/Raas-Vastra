import { getSupabaseClient } from "./supabaseClient";
import type { Product } from "@/types/db";

export async function addToWishlist(productId: string) {
  const supabase = getSupabaseClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    const err: any = new Error("NOT_LOGGED_IN");
    err.code = "NOT_LOGGED_IN";
    throw err;
  }

  const { error } = await supabase
    .from("wishlist_items")
    .upsert(
      {
        user_id: user.id,
        product_id: productId,
      },
      { onConflict: "user_id,product_id" }
    );

  if (error) throw error;
}

export async function removeFromWishlist(productId: string) {
  const supabase = getSupabaseClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    const err: any = new Error("NOT_LOG_LOGGED_IN");
    err.code = "NOT_LOGGED_IN";
    throw err;
  }

  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", productId);

  if (error) throw error;
}

export async function isInWishlist(productId: string) {
  const supabase = getSupabaseClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) return false;

  const { data, error } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (error) {
    console.error("isInWishlist error:", error);
    return false;
  }

  return !!data;
}

export async function fetchWishlistProducts() {
  const supabase = getSupabaseClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return { items: [] as Product[], isLoggedIn: false };

  const { data: rows, error } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .eq("user_id", user.id);

  if (error) {
    console.error("fetchWishlistProducts error:", error);
    return { items: [] as Product[], isLoggedIn: true };
  }

  if (!rows || rows.length === 0) {
    return { items: [] as Product[], isLoggedIn: true };
  }

  const productIds = rows.map((r: any) => r.product_id);

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("*")
    .in("id", productIds);

  if (productsError) {
    console.error("fetchWishlistProducts products error:", productsError);
    return { items: [] as Product[], isLoggedIn: true };
  }

  return {
    items: (products as Product[]) || [],
    isLoggedIn: true,
  };
}

