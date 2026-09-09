'use client';

/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Product } from '@/lib/products';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

type SiteSearchProps = {
  products: Product[];
  className?: string;
};

export function SiteSearch({ products, className = '' }: SiteSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return products;

    return products.filter((product) =>
      [
        product.title,
        product.label,
        product.era,
        product.category,
        product.condition,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [products, query]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={`searchTrigger ${className}`.trim()}>
        Search
      </DialogTrigger>
      <DialogContent
        className="searchPanel"
        initialFocus={inputRef}
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Search Trouvé</DialogTitle>
        <DialogDescription className="sr-only">
          Search the complete Trouvé vintage collection.
        </DialogDescription>

        <div className="searchTopline">
          <span className="searchWordmark">TROUVÉ</span>
          <DialogClose className="searchClose" aria-label="Close search">
            Close
          </DialogClose>
        </div>

        <label className="searchField">
          <span className="sr-only">Search the collection</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pieces, designers, eras…"
            type="search"
          />
          <span aria-hidden="true">⌕</span>
        </label>

        <div className="searchSummary" aria-live="polite">
          <span>{query ? 'Search results' : 'The collection'}</span>
          <span>
            {results.length} {results.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        <div className="searchResults">
          {results.map((product) => (
            <a
              className="searchResult"
              href={`/shop/${product.slug}`}
              key={product.slug}
              onClick={() => setOpen(false)}
            >
              <div className="searchResultImage">
                <Image src={product.image} alt="" fill sizes="96px" />
              </div>
              <div className="searchResultCopy">
                <span>
                  {product.label} · {product.era}
                </span>
                <h3>{product.title}</h3>
              </div>
              <span className="searchResultPrice">
                {priceFormatter.format(product.price)}
              </span>
            </a>
          ))}

          {!results.length && (
            <div className="searchEmpty">
              <p>No pieces found.</p>
              <span>Try a designer, decade, or item type.</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
