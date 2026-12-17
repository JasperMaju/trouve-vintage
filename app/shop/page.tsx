import type { Metadata } from 'next';
import { Collection } from '@/components/collection';
import { StoreNavigation, StoreFooter } from '@/components/store-navigation';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'Shop — Trouvé',
  description: 'Shop one-of-one vintage pieces selected by Trouvé.',
};

export default async function ShopPage() {
  const products = await getCatalogProducts();

  return (
    <main className="shopPage">
      <StoreNavigation products={products} current="shop" />

      <Collection products={products.filter((p) => !p.archived)} />

      <StoreFooter />
    </main>
  );
}
