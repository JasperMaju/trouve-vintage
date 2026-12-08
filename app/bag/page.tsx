import { BagContents } from '@/components/bag';
import { getCatalogProducts, canOpenCheckout } from '@/lib/shopify';
export const metadata = {
  title: 'Shopping bag — Trouvé',
  robots: { index: false },
};
export default async function Bag() {
  const [products, checkoutOpen] = await Promise.all([
    getCatalogProducts(),
    canOpenCheckout(),
  ]);
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <a className="shopLogo" href="/">
          TROUVÉ
        </a>
        <BagContents products={products} checkoutOpen={checkoutOpen} />
      </article>
    </main>
  );
}
