import { BagLink } from '@/components/bag';

import Image from 'next/image';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProducts } from '@/lib/shopify';

export default async function Home() {
  const products = await getCatalogProducts();

  return (
    <main className="home">
      <Image
        className="homeImage"
        src="/images/trouve-hero-v2.png"
        alt="Woman wearing a sculptural oxblood vintage dress in a sunlit courtyard"
        fill
        priority
        sizes="100vw"
      />
      <div className="veil" />
      <header className="header">
        <nav className="nav navLeft" aria-label="Shop navigation">
          <a href="/shop">New arrivals</a>
          <a href="/shop">Shop</a>
          <a href="/archive">Archive</a>
        </nav>
        <a className="logo" href="/" aria-label="Trouvé home">
          TROUVÉ
        </a>
        <nav className="nav navRight" aria-label="Information navigation">
          <a href="/about">About</a>
          <SiteSearch products={products} />
          <BagLink />
        </nav>
      </header>
      <nav className="mobileNav" aria-label="Mobile navigation">
        <a href="/shop">Shop</a>
        <a href="/archive">Archive</a>
        <a href="/about">About</a>
        <SiteSearch products={products} />
        <BagLink />
      </nav>
      <footer className="homeFooter">
        <nav className="footerLinks" aria-label="Customer care"><a href="/contact">Contact</a><a href="/shipping-returns">Shipping &amp; returns</a></nav>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
