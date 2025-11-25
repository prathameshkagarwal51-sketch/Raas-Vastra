export type Product = {
  id: string
  name: string
  slug: string
  description?: string | null
  price_inr: number
  mrp_inr?: number | null
  images?: string | null    // single image URL as text
  in_stock?: boolean
  created_at?: string
  updated_at?: string
}

