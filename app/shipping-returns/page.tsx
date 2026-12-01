import { getPublishedPolicies } from '@/lib/shopify';
export const metadata = { title: 'Shipping & returns — Trouvé' };
export default async function Policies() {
  const policies = await getPublishedPolicies();
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <a className="textLink" href="/shop">
          Back to shop
        </a>
        <h1>Shipping &amp; returns</h1>
        <h2>Shipping</h2>
        <p>
          We ship orders via UPS within 2–4 business days of purchase. Customers
          are responsible for shipping costs.
        </p>
        <h2>Returns</h2>
        <p>
          All sales are final, except where a return is required by law. If you
          have questions about a piece’s condition, fit, or measurements, please
          contact us at{' '}
          <a className="textLink" href="mailto:inquiries@trouvevintage.co">
            inquiries@trouvevintage.co
          </a>{' '}
          before ordering.
        </p>
        {policies.length > 0 && (
          <nav className="footerLinks" aria-label="Store policies">
            {policies.map((policy) => (
              <a className="textLink" key={policy.url} href={policy.url}>
                {policy.title}
              </a>
            ))}
          </nav>
        )}
      </article>
    </main>
  );
}
