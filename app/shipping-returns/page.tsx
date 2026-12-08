import { getPublishedPolicies } from '@/lib/shopify';
export const metadata = { title: 'Shipping & returns — Trouvé' };
export default async function Policies() {
  const policies = await getPublishedPolicies();
  const shipping =
    policies?.shipping ||
    'We ship orders via UPS within 2–4 business days of purchase. Customers are responsible for shipping costs. U.S. shipping is $8 for Standard and $15 for Express. Transit times begin once UPS receives your order.';
  const returns =
    policies?.returns ||
    'All sales are final, except where a return is required by law. If you have questions about a piece’s condition, fit, or measurements, please contact us at inquiries@trouvevintage.co before ordering.';
  const email = 'inquiries@trouvevintage.co';
  const links = policies?.links ?? [];
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <a className="textLink" href="/shop">
          Back to shop
        </a>
        <h1>Shipping &amp; returns</h1>
        <h2>Shipping</h2>
        <p className="policyCopy">{shipping}</p>
        <h2>Returns</h2>
        <p className="policyCopy">
          {returns.split(/(inquiries@trouvevintage\.co)/i).map((part, index) =>
            part.toLowerCase() === email ? (
              <a key={index} className="textLink" href={`mailto:${email}`}>
                {part}
              </a>
            ) : (
              part
            ),
          )}
        </p>
        {links.length > 0 && (
          <nav className="footerLinks" aria-label="Store policies">
            {links.map((policy) => (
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
