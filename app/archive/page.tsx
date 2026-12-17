import { ProductGrid } from '@/components/collection';
import type { Metadata } from 'next';
import { StoreNavigation, StoreFooter } from '@/components/store-navigation';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'Archive — Trouvé',
  description:
    'A collection of past Trouvé finds, kept for their beauty and character.',
};

export default async function ArchivePage() {
  const products = await getCatalogProducts();

  const archived = products.filter((p) => p.archived);
  return (
    <main className="shopPage archivePage">
      <StoreNavigation products={products} current="archive" />

      <section className="catalogHeading" aria-labelledby="archive-title">
        <h1 id="archive-title">Archive</h1>
      </section>
      <div className="archiveIntroduction">
        <p>A collection of past finds, kept for their beauty and character.</p>
      </div>
      {archived.length ? (
        <ProductGrid products={archived} />
      ) : (
        <section className="archiveEmpty" aria-label="Archive collection">
          <p>The archive is being curated.</p>
          <a className="textLink" href="/shop">
            Explore the shop
          </a>
        </section>
      )}

      <StoreFooter />
    </main>
  );
}
