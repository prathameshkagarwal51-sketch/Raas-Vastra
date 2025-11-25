import { getSupabaseClient } from "./supabaseClient"
import type { Product } from "@/types/db"

export async function fetchAllProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient()

  const { data, error } = await supabase.from("products").select("*")

  if (error) {
    console.error("Error fetching products:", error)
    return []
  }

  return (data as Product[]) || []
}

