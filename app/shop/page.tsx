import { BagLink } from '@/components/bag';
/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
import type { Metadata } from 'next';
import { Collection } from '@/components/collection';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'Shop — Trouvé',
  description: 'Shop one-of-one vintage pieces selected by Trouvé.',
};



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
          <BagLink />
        </nav>
      </header>

      <nav className="shopMobileNav" aria-label="Mobile navigation">
        <a className="active" href="/shop" aria-current="page">
          Shop
        </a>
        <a href="/archive">Archive</a>
        <a href="/about">About</a>
        <SiteSearch products={products} />
        <BagLink />
      </nav>

      <Collection products={products.filter(p => !p.archived)} />

      <footer className="shopFooter">
        <nav className="footerLinks" aria-label="Customer care"><a href="/contact">Contact</a><a href="/shipping-returns">Shipping &amp; returns</a></nav>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
