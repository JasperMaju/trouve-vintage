'use client';

/* oxlint-disable next/no-html-link-for-pages -- Hosted navigation requires full-document links. */

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Dialog as SearchDialog } from '@base-ui/react/dialog';
import {
  Dialog,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Product } from '@/lib/products';

import { money } from '@/lib/money';

type SiteSearchProps = {
  products: Product[];
  className?: string;
};

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function SiteSearch({ products, className = '' }: SiteSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) return products;

    const terms = normalizedQuery.split(/\s+/);
    return products.filter((product) => {
      const details = normalize(
        [
          product.title,
          product.label,
          product.era,
          product.category,
          product.condition,
          product.description,
          product.material,
          product.size,
        ].join(' '),
      );
      return terms.every((term) => details.includes(term));
    });
  }, [products, query]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
    >
      <DialogTrigger className={`searchTrigger ${className}`.trim()}>
        Search
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <SearchDialog.Popup className="searchPanel" initialFocus={inputRef}>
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
              placeholder="Search the collection"
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  !event.nativeEvent.isComposing &&
                  query.trim() &&
                  results.length === 1
                ) {
                  window.location.assign('/shop/' + results[0].slug);
                }
              }}
              type="search"
            />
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
                    {product.label} · {product.archived ? 'Archive' : product.era}
                  </span>
                  <h3>{product.title}</h3>
                </div>
                <span className="searchResultPrice">
                  {money(product.price, product.currency)}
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
        </SearchDialog.Popup>
      </DialogPortal>
    </Dialog>
  );
}
