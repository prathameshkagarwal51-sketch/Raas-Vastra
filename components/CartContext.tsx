"use client"
import React, { createContext, useContext, useEffect, useState } from "react"

type CartItem = {
  id: string
  title: string
  price: number
  qty: number
  img?: string
}

type CartContextType = {
  items: CartItem[]
  add: (item: Omit<CartItem, "qty">, qty?: number) => void
  remove: (id: string) => void
  updateQty: (id: string, qty: number) => void
  clear: () => void
  total: number
  count: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("raas_cart_v1")
      if (raw) setItems(JSON.parse(raw))
    } catch (e) { /* ignore */ }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem("raas_cart_v1", JSON.stringify(items))
    } catch (e) {}
  }, [items])

  const add = (item: Omit<CartItem, "qty">, qty = 1) => {
    setItems(prev => {
      const exist = prev.find(p => p.id === item.id)
      if (exist) {
        return prev.map(p => p.id === item.id ? { ...p, qty: p.qty + qty } : p)
      }
      return [...prev, { ...item, qty }]
    })
  }

  const remove = (id: string) => setItems(prev => prev.filter(p => p.id !== id))

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) return remove(id)
    setItems(prev => prev.map(p => p.id === id ? { ...p, qty } : p))
  }

  const clear = () => setItems([])

  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  const count = items.reduce((s, i) => s + i.qty, 0)

  return (
    <CartContext.Provider value={{ items, add, remove, updateQty, clear, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside CartProvider")
  return ctx
}
