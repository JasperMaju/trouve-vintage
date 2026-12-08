import { BagLink } from '@/components/bag';
/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */
import type { Metadata } from 'next';
import { Gallery } from '@/components/gallery';
import { AddPiece } from '@/components/bag';
import { money } from '@/lib/money';
import { SiteSearch } from '@/components/site-search';
import { getCatalogProduct, getCatalogProducts } from '@/lib/shopify';



type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);

  return product
    ? { title: `${product.title} — Trouvé`, description: product.description, openGraph: { title: product.title, description: product.description, images: [product.image] } }
    : { title: 'Piece Not Found — Trouvé' };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const products = await getCatalogProducts();
  const product = products.find(p => p.slug === slug);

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
          <a href="/archive">Archive</a>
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
        <a href="/archive">Archive</a>
        <a href="/about">About</a>
        <SiteSearch products={products} />
        <BagLink />
      </nav>

      <a className="productBack" href={product.archived ? '/archive' : '/shop'}>
        {product.archived ? 'Back to archive' : 'Back to shop'}
      </a>

      <article className="productLayout">
        <Gallery product={product} />

        <div className="productInfo">
          <p className="productEyebrow">
            {product.label} · {product.era}
          </p>
          <h1>{product.title}</h1>
          <p className="productPagePrice">
            {money(product.price, product.currency)}
          </p>
          {product.description && <p className="productDescription">{product.description}</p>}

          <dl className="productFacts">
            {product.condition && <div>
              <dt>Condition</dt>
              <dd>{product.condition}</dd>
            </div>}
            {product.dimensions && <div>
              <dt>Dimensions</dt>
              <dd>{product.dimensions}</dd>
            </div>}
            {product.handleDrop && (
              <div>
                <dt>Handle drop</dt>
                <dd>{product.handleDrop}</dd>
              </div>
            )}
            <div>
              <dt>Availability</dt>
              <dd>
                {product.archived ? 'Archived' : product.availableForSale === undefined ? 'Preview' : product.availableForSale ? 'Available' : 'Sold out'}
              </dd>
            </div>
            {product.size && <div><dt>Size</dt><dd>{product.size}</dd></div>}
            {product.material && <div><dt>Material</dt><dd>{product.material}</dd></div>}
          </dl>

          {product.availableForSale && !product.archived && product.variantId && <AddPiece id={product.variantId} />}
          <a
            className="textLink inquiryLink"
            href={`mailto:inquiries@trouvevintage.co?subject=${encodeURIComponent(`Inquiry: ${product.title}`)}`}
          >
            Inquire about this piece
          </a>
          <p className="productNote">
            One of one · Thoughtfully sourced in Los Angeles
          </p>
          {!product.archived && (
            <p className="productNote">
              <a className="textLink" href="/shipping-returns">Shipping &amp; final sale policy</a>
            </p>
          )}
        </div>
      </article>

      <footer className="shopFooter">
        <nav className="footerLinks" aria-label="Customer care"><a href="/contact">Contact</a><a href="/shipping-returns">Shipping &amp; returns</a></nav>
        <span>Los Angeles · Est. 2026</span>
      </footer>
    </main>
  );
}
