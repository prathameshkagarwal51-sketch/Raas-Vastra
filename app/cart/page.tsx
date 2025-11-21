import CartView from "@/components/CartView"

export default function Page() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-serif mb-4">Your Cart</h1>
      <CartView />
    </div>
  )
}
