import { getSupabaseClient } from "./supabaseClient";
import type { CartItemWithProduct, Product } from "@/types/db";

// 1️⃣ ADD TO CART
export async function addToCart(productId: string) {
  const supabase = getSupabaseClient();

  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userError || !user) {
    const err: any = new Error("NOT_LOGGED_IN");
    err.code = "NOT_LOGGED_IN";
    throw err;
  }

  // Check if already in cart
  const { data: existing } = await supabase
    .from("cart_items")
    .select("*")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: existing.quantity + 1 })
      .eq("id", existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("cart_items").insert({
      user_id: user.id,
      product_id: productId,
      quantity: 1,
    });
    if (error) throw error;
  }
}

// 2️⃣ GET CART ITEMS + PRODUCTS
export async function fetchCartItemsWithProducts() {
  const supabase = getSupabaseClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return { items: [], total: 0, isLoggedIn: false };

  const { data: cart } = await supabase
    .from("cart_items")
    .select("*")
    .eq("user_id", user.id);

  if (!cart || cart.length === 0)
    return { items: [], total: 0, isLoggedIn: true };

  const productIds = cart.map((c) => c.product_id);

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .in("id", productIds);

  const items: CartItemWithProduct[] = cart.map((c) => ({
    id: c.id,
    quantity: c.quantity,
    product: products?.find((p) => p.id === c.product_id) as Product,
  }));

  const total = items.reduce(
    (sum, item) => sum + item.product.price_inr * item.quantity,
    0
  );

  return { items, total, isLoggedIn: true };
}

// 3️⃣ UPDATE CART QUANTITY (+ / -)
export async function updateCartItemQuantity(
  cartItemId: string,
  newQuantity: number
) {
  const supabase = getSupabaseClient();

  if (newQuantity <= 0) {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId);
    if (error) throw error;
    return;
  }

  const { error } = await supabase
    .from("cart_items")
    .update({ quantity: newQuantity })
    .eq("id", cartItemId);

  if (error) throw error;
}

// 4️⃣ PLACE ORDER
export async function placeOrder() {
  const supabase = getSupabaseClient();

  // user check
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;
  if (userError || !user) {
    const err: any = new Error("NOT_LOGGED_IN");
    err.code = "NOT_LOGGED_IN";
    throw err;
  }

  // get cart
  const { items, total } = await fetchCartItemsWithProducts();
  if (items.length === 0) {
    const err: any = new Error("EMPTY_CART");
    err.code = "EMPTY_CART";
    throw err;
  }

  // stock validation (avoid oversell)
  for (const item of items) {
    if (item.product.stock_qty < item.quantity) {
      const err: any = new Error(
        `"${item.product.name}" does not have enough stock.`
      );
      err.code = "OUT_OF_STOCK";
      throw err;
    }
  }

  // profile fetch
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, shipping_address")
    .eq("user_id", user.id)
    .maybeSingle();

  const customerName = profile?.full_name || user.email || null;
  const customerPhone = profile?.phone || null;
  const shippingAddress = profile?.shipping_address || null;

  const loyaltyPoints = Math.floor(total / 100);

  // order payload (NOW INCLUDES SKU)
  const payload = {
    user_id: user.id,
    total_inr: total,
    status: "pending",
    items: items.map((i) => ({
      product_id: i.product.id,
      sku: (i.product as any).sku ?? null,
      name: i.product.name,
      price_inr: i.product.price_inr,
      quantity: i.quantity,
    })),
    customer_name: customerName,
    customer_email: user.email ?? null,
    customer_phone: customerPhone,
    shipping_address: shippingAddress,
    loyalty_points_awarded: loyaltyPoints,
    thankyou_message: `Dear ${customerName ?? "customer"}, thank you for choosing Raas Vastra. Your saree is being prepared with care ✨`,
  };

  // insert into orders
  const { error: orderError } = await supabase.from("orders").insert(payload);
  if (orderError) throw orderError;

  // decrement stock in products table
  for (const item of payload.items) {
    await supabase.rpc("decrement_stock", {
      p_product_id: item.product_id,
      p_quantity: item.quantity,
    });
  }

  // clear cart
  await supabase.from("cart_items").delete().eq("user_id", user.id);

  return { success: true, total };
}

