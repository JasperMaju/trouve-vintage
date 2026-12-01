import { BagLink } from '@/components/bag';
import { ProductGrid } from '@/components/collection';
/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
import type { Metadata } from 'next';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'Archive — Trouvé',
  description:
    'A collection of past Trouvé finds, kept for their beauty and character.',
};

export default async function ArchivePage() {
  const products = await getCatalogProducts();

  const archived = products.filter(p => p.archived);
  return (
    <main className="shopPage archivePage">
      <header className="shopHeader">
        <nav className="shopNav shopNavLeft" aria-label="Shop navigation">
          <a href="/shop">New arrivals</a>
          <a href="/shop">Shop</a>
          <a className="active" href="/archive" aria-current="page">
            Archive
          </a>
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
        <a href="/shop">Shop</a>
        <a className="active" href="/archive" aria-current="page">
          Archive
        </a>
        <a href="/about">About</a>
        <SiteSearch products={products} />
        <BagLink />
      </nav>

      <section className="catalogHeading" aria-labelledby="archive-title">
        <h1 id="archive-title">Archive</h1>
      </section>
      <div className="archiveIntroduction">
        <p>A collection of past finds, kept for their beauty and character.</p>
      </div>
      {archived.length ? <ProductGrid products={archived}/> : <section className="archiveEmpty" aria-label="Archive collection">
        <p>The archive is being curated.</p>
        <a className="textLink" href="/shop">
          Explore the shop
        </a>
      </section>}

      <footer className="shopFooter">
        <nav className="footerLinks" aria-label="Customer care"><a href="/contact">Contact</a><a href="/shipping-returns">Shipping &amp; returns</a></nav>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
