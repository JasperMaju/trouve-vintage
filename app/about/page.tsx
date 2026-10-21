/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
import type { Metadata } from 'next';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProducts } from '@/lib/shopify';

export const metadata: Metadata = {
  title: 'About — Trouvé',
  description: 'Trouvé is a collection of both vintage and luxury pieces individually selected for their enduring nature.',
};

export default async function AboutPage() {
  const products = await getCatalogProducts();

  return (
    <main className="shopPage aboutPage">
      <header className="shopHeader">
        <nav className="shopNav shopNavLeft" aria-label="Shop navigation">
          <a href="/shop">New arrivals</a>
          <a href="/shop">Shop</a>
          <a href="/archive">Archive</a>
        </nav>
        <a className="shopLogo" href="/" aria-label="Trouvé home">TROUVÉ</a>
        <nav className="shopNav shopNavRight" aria-label="Information navigation">
          <a className="active" href="/about" aria-current="page">About</a>
          <SiteSearch products={products} />
          <span>Bag (0)</span>
        </nav>
      </header>
      <nav className="shopMobileNav" aria-label="Mobile navigation">
        <a href="/shop">Shop</a>
        <a href="/archive">Archive</a>
        <a className="active" href="/about" aria-current="page">About</a>
        <SiteSearch products={products} />
        <span>Bag (0)</span>
      </nav>
      <article className="aboutStory" aria-labelledby="about-title">
        <div className="aboutIntroduction">
          <h1 id="about-title">About Trouvé</h1>
          <p className="aboutLead">Trouvé is a collection of both vintage and luxury pieces individually selected for their enduring nature.</p>
        </div>
        <div className="aboutBody">
        <p>We are drawn to pieces that exude presence with effortless silhouettes and a timelessness that allows these pieces to move between eras. Our selections span from iconic design houses to labels that may be new to you.</p>
        <p>Founded in Los Angeles by siblings and shaped by a deep appreciation of fashion, art, and architecture, Trouvé is an evolving lens through which to rediscover objects worth finding again.</p>
        </div>
      </article>
      <footer className="shopFooter">
        <span>Luxury vintage, found again</span>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
