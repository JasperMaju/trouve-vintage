'use client';
import { useState } from 'react';
import Image from 'next/image';
import type { Product } from '@/lib/products';
import { money } from '@/lib/money';

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <section
      className={`productGrid ${products.length === 1 ? 'productGridSingle' : ''}`}
      aria-label="Collection pieces"
    >
      {products.map((product, index) => (
        <article className="productCard" key={product.slug}>
          <a className="productCardLink" href={`/shop/${product.slug}`}>
            <div className="productImageWrap">
              <Image
                className="productImage"
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="260px"
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </div>
            <div className="productDetails">
              <h2>{product.title}</h2>
              <p className="productPrice">
                {money(product.price, product.currency)}
              </p>
              {product.availableForSale === false && <small>Sold out</small>}
            </div>
          </a>
        </article>
      ))}
    </section>
  );
}

export function Collection({ products }: { products: Product[] }) {
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const visible = products.filter((p) => !category || p.category === category);
  if (sort !== 'newest')
    visible.sort((a, b) =>
      sort === 'low' ? a.price - b.price : b.price - a.price,
    );
  return (
    <>
      <section className="catalogHeading">
        <h1>Shop</h1>
        <span aria-live="polite">
          {visible.length} {visible.length === 1 ? 'piece' : 'pieces'}
        </span>
      </section>
      <div className="collectionControls">
        <label>
          Category{' '}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All pieces</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Sort by{' '}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
        {(category || sort !== 'newest') && (
          <button
            onClick={() => {
              setCategory('');
              setSort('newest');
            }}
          >
            Reset
          </button>
        )}
      </div>
      {visible.length ? (
        <ProductGrid products={visible} />
      ) : (
        <p className="archiveEmpty">No pieces to show.</p>
      )}
    </>
  );
}
