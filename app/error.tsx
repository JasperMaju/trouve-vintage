'use client';
export default function StoreError({ reset }: { reset: () => void }) {
  return (
    <main className="shopPage">
      <article className="aboutStory servicePage">
        <h1>Please try again</h1>
        <p>We couldn’t load this page. Please try again in a moment.</p>
        <button className="textLink" onClick={reset}>
          Try again
        </button>{' '}
        ·{' '}
        <a className="textLink" href="/contact">
          Contact Trouvé
        </a>
      </article>
    </main>
  );
}
