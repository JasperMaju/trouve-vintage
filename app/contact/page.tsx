export const metadata = { title: 'Contact — Trouvé' };
export default function Contact() {
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <a className="textLink" href="/shop">
          Back to shop
        </a>
        <h1>Contact</h1>
        <p>
          For questions about a piece or an order, email{' '}
          <a className="textLink" href="mailto:inquiries@trouvevintage.co">
            inquiries@trouvevintage.co
          </a>
          .
        </p>
        <a className="textLink" href="/shipping-returns">
          Shipping &amp; returns
        </a>
      </article>
    </main>
  );
}
