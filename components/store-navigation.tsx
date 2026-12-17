import { BagLink } from '@/components/bag';
import { SiteSearch } from '@/components/site-search';
import type { Product } from '@/lib/products';

type Section = 'shop' | 'archive' | 'about';
type NavigationProps = { products: Product[]; current?: Section };

function SectionLink({
  section,
  current,
  children,
}: {
  section: Section;
  current?: Section;
  children: string;
}) {
  const selected = section === current;
  return (
    <a
      href={'/' + section}
      className={selected ? 'active' : undefined}
      aria-current={selected ? 'page' : undefined}
    >
      {children}
    </a>
  );
}

export function StoreNavigation({ products, current }: NavigationProps) {
  const shop = (
    <SectionLink section="shop" current={current}>
      Shop
    </SectionLink>
  );
  const archive = (
    <SectionLink section="archive" current={current}>
      Archive
    </SectionLink>
  );
  const about = (
    <SectionLink section="about" current={current}>
      About
    </SectionLink>
  );
  return (
    <>
      <header className="shopHeader">
        <nav className="shopNav shopNavLeft" aria-label="Shop navigation">
          <a href="/shop">New arrivals</a>
          {shop}
          {archive}
        </nav>
        <a className="shopLogo" href="/" aria-label="Trouvé home">
          TROUVÉ
        </a>
        <nav
          className="shopNav shopNavRight"
          aria-label="Information navigation"
        >
          {about}
          <SiteSearch products={products} />
          <BagLink />
        </nav>
      </header>
      <nav className="shopMobileNav" aria-label="Mobile navigation">
        {shop}
        {archive}
        {about}
        <SiteSearch products={products} />
        <BagLink />
      </nav>
    </>
  );
}

export function StoreFooter({ home = false }: { home?: boolean }) {
  return (
    <footer className={home ? 'homeFooter' : 'shopFooter'}>
      <nav className="footerLinks" aria-label="Customer care">
        <a href="/contact">Contact</a>
        <a href="/shipping-returns">Shipping &amp; returns</a>
      </nav>
      <span>Los Angeles · Est. 2026</span>
    </footer>
  );
}
