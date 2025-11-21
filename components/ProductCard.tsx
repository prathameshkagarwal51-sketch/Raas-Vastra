"use client"
import Link from "next/link"
import { useCart } from "./CartContext"

type Props = {
  id: string
  title: string
  price: number
  img: string
  badge?: string
}

export default function ProductCard({ id, title, price, img, badge }: Props) {
  const { add } = useCart()

  return (
    <article className="border rounded-lg overflow-hidden bg-white hover:shadow-md transition">
      <Link href={`/product/${id}`}>
        <div className="aspect-[3/4] w-full bg-gray-50">
          <img src={img} alt={title} className="w-full h-full object-cover" />
        </div>
      </Link>

      <div className="p-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-800">{title}</h3>
          {badge && <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded">{badge}</span>}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <div className="text-sm font-semibold">₹{price}</div>
          <button
            onClick={() => add({ id, title, price, img })}
            className="text-sm px-3 py-1 rounded border hover:bg-gray-50"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  )
}
