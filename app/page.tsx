import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";

const SAMPLE_PRODUCTS = [
  {
    id: "s1",
    title: "Banarasi Silk — Maroon",
    price: 7499,
    img: "https://images.unsplash.com/photo-1543163521-1bf539c55c93?auto=format&fit=crop&w=800&q=60",
    badge: "Bestseller",
  },
  {
    id: "s2",
    title: "Pochampally Ikkat — Blue",
    price: 3499,
    img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=60",
  },
  {
    id: "s3",
    title: "Handloom Cotton — Ivory",
    price: 1999,
    img: "https://images.unsplash.com/photo-1514996937319-344454492b37?auto=format&fit=crop&w=800&q=60",
  },
  {
    id: "s4",
    title: "Organza Partywear — Peach",
    price: 5999,
    img: "https://images.unsplash.com/photo-1558959355-7f6d0bde9e02?auto=format&fit=crop&w=800&q=60",
    badge: "New",
  },
  {
    id: "s5",
    title: "Kanjivaram Silk — Gold",
    price: 12999,
    img: "https://images.unsplash.com/photo-1520975912024-54a0d9b9a6b5?auto=format&fit=crop&w=800&q=60",
  },
];

export default function Home() {
  return (
    <>
      <Hero />
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-serif mb-6">Featured Sarees</h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {SAMPLE_PRODUCTS.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              price={p.price}
              img={p.img}
              badge={p.badge}
            />
          ))}
        </div>
      </section>
    </>
  );
}
