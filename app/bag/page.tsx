import { BagContents } from '@/components/bag';
import { getCatalogProducts, isStorePrivate } from '@/lib/shopify';
export const metadata = { title: 'Shopping bag — Trouvé' };
export default async function Bag() {
  const [products, storePrivate] = await Promise.all([
    getCatalogProducts(),
    isStorePrivate(),
  ]);
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <a className="shopLogo" href="/">
          TROUVÉ
        </a>
        <BagContents products={products} storePrivate={storePrivate} />
      </article>
    </main>
  );
}
