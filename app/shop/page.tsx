import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop — Trouvé",
  description: "Shop one-of-one vintage pieces selected by Trouvé.",
};

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function ShopPage() {
  return (
    <main className="shopPage">
      <header className="shopHeader">
        <nav className="shopNav shopNavLeft" aria-label="Shop navigation">
          <Link href="/shop">New arrivals</Link>
          <Link className="active" href="/shop" aria-current="page">Shop</Link>
          <a href="#">Collections</a>
        </nav>
        <Link className="shopLogo" href="/" aria-label="Trouvé home">TROUVÉ</Link>
        <nav className="shopNav shopNavRight" aria-label="Information navigation">
          <a href="#">About</a>
          <a href="#">Search</a>
          <a href="#">Bag (0)</a>
        </nav>
      </header>

      <nav className="shopMobileNav" aria-label="Mobile navigation">
        <Link className="active" href="/shop" aria-current="page">Shop</Link>
        <a href="#">About</a>
        <a href="#">Bag (0)</a>
      </nav>

      <section className="catalogHeading" aria-labelledby="catalog-title">
        <h1 id="catalog-title">Shop</h1>
        <span>{products.length} {products.length === 1 ? "piece" : "pieces"}</span>
      </section>

      <section className="productGrid" aria-label="Available pieces">
        {products.map((product) => (
          <article className="productCard" key={product.slug}>
            <div className="productImageWrap">
              <Image
                className="productImage"
                src={product.image}
                alt={product.imageAlt}
                fill
                priority
                sizes="(max-width: 760px) 100vw, 34vw"
              />
            </div>
            <div className="productDetails">
              <div>
                <p className="productLabel">{product.label} · {product.era}</p>
                <h2>{product.title}</h2>
              </div>
              <p className="productPrice">{priceFormatter.format(product.price)}</p>
            </div>
            <p className="productMeta">{product.condition} · {product.dimensions} · {product.handleDrop} handle drop</p>
          </article>
        ))}
      </section>

      <footer className="shopFooter">
        <span>Luxury vintage, thoughtfully found</span>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
