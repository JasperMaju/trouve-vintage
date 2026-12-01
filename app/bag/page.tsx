import { BagContents } from '@/components/bag';
import { getCatalogProducts } from '@/lib/shopify';
export const metadata = { title: 'Shopping bag — Trouvé' };
export default async function Bag() {
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <a className="shopLogo" href="/">
          TROUVÉ
        </a>
        <BagContents products={await getCatalogProducts()} />
      </article>
    </main>
  );
}
