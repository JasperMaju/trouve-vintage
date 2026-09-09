/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
import type { Metadata } from 'next';
import Image from 'next/image';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProduct, getCatalogProducts } from '@/lib/shopify';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);

  return product
    ? { title: `${product.title} — Trouvé`, description: product.description }
    : { title: 'Piece Not Found — Trouvé' };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, products] = await Promise.all([
    getCatalogProduct(slug),
    getCatalogProducts(),
  ]);

  if (!product) {
    return (
      <main className="shopPage productNotFound">
        <a className="shopLogo" href="/">
          TROUVÉ
        </a>
        <h1>This piece could not be found.</h1>
        <a className="textLink" href="/shop">
          Return to the collection
        </a>
      </main>
    );
  }

  return (
    <main className="shopPage productPage">
      <header className="shopHeader">
        <nav className="shopNav shopNavLeft" aria-label="Shop navigation">
          <a href="/shop">New arrivals</a>
          <a href="/shop">Shop</a>
          <a href="/shop">Collections</a>
        </nav>
        <a className="shopLogo" href="/" aria-label="Trouvé home">
          TROUVÉ
        </a>
        <nav
          className="shopNav shopNavRight"
          aria-label="Information navigation"
        >
          <a href="mailto:inquiries@trouvevintage.co">About</a>
          <SiteSearch products={products} />
          <span>Bag (0)</span>
        </nav>
      </header>

      <nav className="shopMobileNav" aria-label="Mobile navigation">
        <a href="/shop">Shop</a>
        <SiteSearch products={products} />
        <span>Bag (0)</span>
      </nav>

      <a className="productBack" href="/shop">
        ← Back to shop
      </a>

      <article className="productLayout">
        <div className="productHeroImage">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 58vw"
          />
        </div>

        <div className="productInfo">
          <p className="productEyebrow">
            {product.label} · {product.era}
          </p>
          <h1>{product.title}</h1>
          <p className="productPagePrice">
            {priceFormatter.format(product.price)}
          </p>
          <p className="productDescription">{product.description}</p>

          <dl className="productFacts">
            <div>
              <dt>Condition</dt>
              <dd>{product.condition}</dd>
            </div>
            <div>
              <dt>Dimensions</dt>
              <dd>{product.dimensions}</dd>
            </div>
            {product.handleDrop && (
              <div>
                <dt>Handle drop</dt>
                <dd>{product.handleDrop}</dd>
              </div>
            )}
            <div>
              <dt>Availability</dt>
              <dd>
                {product.availableForSale ? 'Available' : 'Launching October 1'}
              </dd>
            </div>
          </dl>

          <a
            className="productCta"
            href={`mailto:inquiries@trouvevintage.co?subject=${encodeURIComponent(`Inquiry: ${product.title}`)}`}
          >
            Inquire about this piece
          </a>
          <p className="productNote">
            One of one · Thoughtfully sourced in Los Angeles
          </p>
        </div>
      </article>

      <footer className="shopFooter">
        <span>Luxury vintage, thoughtfully found</span>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
