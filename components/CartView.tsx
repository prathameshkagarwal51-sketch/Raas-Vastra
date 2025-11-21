"use client"
import { useCart } from "./CartContext"

export default function CartView() {
  const { items, updateQty, remove, total, clear } = useCart()

  if (items.length === 0) {
    return <div className="py-12 text-center text-gray-500">Your cart is empty.</div>
  }

  return (
    <div className="space-y-4">
      {items.map(i => (
        <div key={i.id} className="flex items-center gap-4 border rounded p-3">
          <img src={i.img || '/sample1.jpg'} alt={i.title} className="w-20 h-20 object-cover rounded" />
          <div className="flex-1">
            <div className="font-medium">{i.title}</div>
            <div className="text-sm text-gray-500">₹{i.price}</div>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-2 py-1 border rounded" onClick={() => updateQty(i.id, i.qty - 1)}>-</button>
            <div>{i.qty}</div>
            <button className="px-2 py-1 border rounded" onClick={() => updateQty(i.id, i.qty + 1)}>+</button>
          </div>
          <div className="w-28 text-right">
            <div className="font-semibold">₹{i.price * i.qty}</div>
            <button className="text-sm text-red-500 mt-1" onClick={() => remove(i.id)}>Remove</button>
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between mt-6">
        <div>
          <button className="px-4 py-2 rounded border mr-3" onClick={() => clear()}>Clear cart</button>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600">Total</div>
          <div className="text-xl font-semibold">₹{total}</div>
          <div className="mt-3">
            <button className="px-4 py-2 rounded bg-[#7A1E2E] text-white">Checkout</button>
          </div>
        </div>
      </div>
    </div>
  )
}
