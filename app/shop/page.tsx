/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
import type { Metadata } from 'next';
import Image from 'next/image';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'Shop — Trouvé',
  description: 'Shop one-of-one vintage pieces selected by Trouvé.',
};

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export default async function ShopPage() {
  const products = await getCatalogProducts();

  return (
    <main className="shopPage">
      <header className="shopHeader">
        <nav className="shopNav shopNavLeft" aria-label="Shop navigation">
          <a href="/shop">New arrivals</a>
          <a className="active" href="/shop" aria-current="page">
            Shop
          </a>
          <a href="/archive">Archive</a>
        </nav>
        <a className="shopLogo" href="/" aria-label="Trouvé home">
          TROUVÉ
        </a>
        <nav
          className="shopNav shopNavRight"
          aria-label="Information navigation"
        >
          <a href="/about">About</a>
          <SiteSearch products={products} />
          <span>Bag (0)</span>
        </nav>
      </header>

      <nav className="shopMobileNav" aria-label="Mobile navigation">
        <a className="active" href="/shop" aria-current="page">
          Shop
        </a>
        <a href="/archive">Archive</a>
        <a href="/about">About</a>
        <SiteSearch products={products} />
        <span>Bag (0)</span>
      </nav>

      <section className="catalogHeading" aria-labelledby="catalog-title">
        <h1 id="catalog-title">Shop</h1>
        <span>
          {products.length} {products.length === 1 ? 'piece' : 'pieces'}
        </span>
      </section>

      <section
        className={`productGrid ${products.length === 1 ? 'productGridSingle' : ''}`}
        aria-label="Available pieces"
      >
        {products.map((product, index) => (
          <article className="productCard" key={product.slug}>
            <a className="productCardLink" href={`/shop/${product.slug}`}>
              <div className="productImageWrap">
                <Image
                  className="productImage"
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  sizes="(max-width: 760px) 100vw, (max-width: 960px) 50vw, 42vw"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </div>
              <div className="productDetails">
                <div>
                  <p className="productLabel">
                    {product.label} · {product.era}
                  </p>
                  <h2>{product.title}</h2>
                </div>
                <p className="productPrice">
                  {priceFormatter.format(product.price)}
                </p>
              </div>
              <p className="productMeta">
                {[
                  product.condition,
                  product.dimensions,
                  product.handleDrop && `${product.handleDrop} handle drop`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </a>
          </article>
        ))}
      </section>

      <footer className="shopFooter">
        <span>Luxury vintage, found again</span>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
