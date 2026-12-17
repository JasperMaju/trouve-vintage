import type { Metadata } from 'next';
import { StoreNavigation, StoreFooter } from '@/components/store-navigation';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'About — Trouvé',
  description:
    'Trouvé is a collection of both vintage and luxury pieces individually selected for their enduring nature.',
};

export default async function AboutPage() {
  const products = await getCatalogProducts();

  return (
    <main className="shopPage aboutPage">
      <StoreNavigation products={products} current="about" />
      <article className="aboutStory" aria-labelledby="about-title">
        <h1 id="about-title">About Trouvé</h1>
        <p>
          Trouvé is a collection of both vintage and luxury pieces individually
          selected for their enduring nature.
        </p>
        <p>
          We are drawn to pieces that exude presence with effortless silhouettes
          and a timelessness that allows these pieces to move between eras. Our
          selections span from iconic design houses to labels that may be new to
          you.
        </p>
        <p>
          Founded in Los Angeles by siblings and shaped by a deep appreciation
          of fashion, art, and architecture, Trouvé is an evolving lens through
          which to rediscover objects worth finding again.
        </p>
      </article>
      <StoreFooter />
    </main>
  );
}
