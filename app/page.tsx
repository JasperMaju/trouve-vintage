/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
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
          <a href="mailto:inquiries@trouvevintage.co">About</a>
          <SiteSearch products={products} />
          <span>Bag (0)</span>
        </nav>
      </header>
      <nav className="mobileNav" aria-label="Mobile navigation">
        <a href="/shop">Shop</a>
        <a href="/archive">Archive</a>
        <SiteSearch products={products} />
        <span>Bag (0)</span>
      </nav>
      <footer className="homeFooter">
        <span>Luxury vintage, found again</span>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
