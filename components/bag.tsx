'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Product } from '@/lib/products';
import { money } from '@/lib/money';

const key = 'trouve-bag-v1';
function snapshot() {
  try {
    return localStorage.getItem(key) || '[]';
  } catch {
    return '[]';
  }
}
function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener('bagchange', update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener('bagchange', update);
  };
}
function decode(value: string): string[] {
  try {
    const items = JSON.parse(value);
    return Array.isArray(items)
      ? [...new Set<string>(items.filter((id) => typeof id === 'string'))]
      : [];
  } catch {
    return [];
  }
}
function useIds() {
  return decode(useSyncExternalStore(subscribe, snapshot, () => '[]'));
}
function save(ids: string[]) {
  localStorage.setItem(key, JSON.stringify(ids));
  window.dispatchEvent(new Event('bagchange'));
}
export function BagLink() {
  return <a href="/bag">Bag ({useIds().length})</a>;
}
export function AddPiece({ id }: { id: string }) {
  const ids = useIds();
  const [error, setError] = useState('');
  if (ids.includes(id))
    return (
      <a className="productCta" href="/bag">
        View bag
      </a>
    );
  return (
    <>
      <button
        className="productCta"
        onClick={() => {
          try {
            save([...new Set([...decode(snapshot()), id])]);
          } catch {
            setError('Please enable browser storage to use your bag.');
          }
        }}
      >
        Add to bag
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function BagContents({
  products,
  checkoutOpen,
}: {
  products: Product[];
  checkoutOpen: boolean;
}) {
  const ids = useIds();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    // Browsers can restore the disabled checkout button after Back from Shopify.
    function onReturn(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener('pageshow', onReturn);
    return () => window.removeEventListener('pageshow', onReturn);
  }, []);
  const lines = ids.map((id) => ({
    id,
    product: products.find((p) => p.variantId === id),
  }));
  const eligible = lines.every(
    (l) => l.product?.availableForSale && !l.product.archived,
  );
  const totals = new Map<string, number>();
  for (const { product: p } of lines)
    if (p?.availableForSale && !p.archived)
      totals.set(p.currency, (totals.get(p.currency) || 0) + p.price);
  async function checkout() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
        signal: AbortSignal.timeout(20000),
      });
      const result = (await response.json()) as {
        url?: string;
        message?: string;
      };
      if (!response.ok || !result.url)
        throw new Error(
          result.message || 'Checkout is temporarily unavailable.',
        );
      if (JSON.stringify(decode(snapshot())) !== JSON.stringify(ids)) {
        throw new Error('Your bag changed. Review it before continuing.');
      }
      window.location.assign(result.url);
    } catch (error) {
      setMessage(
        error instanceof Error && error.name === 'Error'
          ? error.message
          : 'We couldn’t reach checkout. Please try again.',
      );
      setBusy(false);
    }
  }
  return (
    <>
      <h1>Shopping bag</h1>
      {!ids.length ? (
        <p>Your bag is empty.</p>
      ) : (
        <>
          <ul className="bagLines">
            {lines.map(({ id, product: p }) => (
              <li key={id}>
                <div className="bagItem">
                  {/* oxlint-disable-next-line next/no-img-element -- This thumbnail uses the catalog image URL directly. */}
                  {p && <img src={p.image} alt="" width="64" height="80" />}
                  <div>
                    {p ? (
                      <a href={'/shop/' + p.slug}>{p.title}</a>
                    ) : (
                      'Unavailable piece'
                    )}
                    <small>
                      {p && money(p.price, p.currency)}{' '}
                      {(!p?.availableForSale || p.archived) && ' · Unavailable'}
                    </small>
                  </div>
                </div>
                <button
                  aria-label={`Remove ${p?.title || 'unavailable piece'} from bag`}
                  disabled={busy}
                  onClick={() => {
                    try {
                      save(decode(snapshot()).filter((x) => x !== id));
                      setMessage('');
                    } catch {
                      setMessage('Your bag could not be updated.');
                    }
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <p className="bagSubtotal">
            Subtotal:{' '}
            {[...totals]
              .map(([currency, total]) => money(total, currency))
              .join(' + ') || '—'}
          </p>
          {!eligible && <p>Remove unavailable pieces to continue.</p>}
          <a className="textLink" href="/shipping-returns">
            Shipping &amp; returns
          </a>
          {!checkoutOpen ? (
            <>
              <p>
                Online checkout is currently closed. For questions about a
                piece, email us.
              </p>
              <a
                className="productCta"
                href={`mailto:inquiries@trouvevintage.co?subject=Trouv%C3%A9%20inquiry&body=${encodeURIComponent(
                  lines
                    .map(
                      ({ product }) =>
                        product &&
                        `${product.title}\nhttps://trouvevintage.co/shop/${product.slug}`,
                    )
                    .filter(Boolean)
                    .join('\n\n'),
                )}`}
              >
                Inquire about my bag
              </a>
            </>
          ) : (
            <button
              className="productCta"
              disabled={!eligible || busy}
              onClick={checkout}
            >
              {busy ? 'Opening checkout…' : 'Continue to checkout'}
            </button>
          )}
        </>
      )}
      {message && <p role="alert">{message}</p>}
      <a className="textLink" href="/shop">
        Continue shopping
      </a>
    </>
  );
}
