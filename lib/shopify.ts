import { products as previewProducts, type Product } from '@/lib/products';

const storefrontQuery = `
  query CatalogProducts($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        handle
        title
        vendor
        productType
        description
        tags
        images(first: 12) { nodes { url altText } }
        featuredImage {
          url
          altText
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        variants(first: 1) {
          nodes {
            id
            price { amount currencyCode }
            availableForSale
          }
        }
      }
    }
  }
`;

type ShopifyProduct = {
  handle: string;
  title: string;
  vendor: string;
  productType: string;
  description: string;
  tags: string[];
  images: { nodes: { url: string; altText: string | null }[] };
  featuredImage: { url: string; altText: string | null } | null;
  priceRange: {
    minVariantPrice: { amount: string; currencyCode: string };
  };
  variants: {
    nodes: Array<{
      id: string;
      price: { amount: string; currencyCode: string };
      availableForSale: boolean;
    }>;
  };
};

function tagValue(tags: string[], name: string, fallback: string) {
  const prefix = `${name}:`;
  return (
    tags
      .find((tag) => tag.toLowerCase().startsWith(prefix.toLowerCase()))
      ?.slice(prefix.length)
      .trim() || fallback
  );
}

function fromShopify(product: ShopifyProduct): Product {
  const variant = product.variants.nodes[0];

  return {
    slug: product.handle,
    title: product.title,
    label: product.vendor || 'Trouvé Vintage',
    era: tagValue(product.tags, 'Era', 'Vintage'),
    category: product.productType || 'Vintage',
    price: Number(
      (variant?.price ?? product.priceRange.minVariantPrice).amount,
    ),
    currency: (variant?.price ?? product.priceRange.minVariantPrice)
      .currencyCode,
    archived: product.tags.some(
      (tag) => tag.trim().toLowerCase() === 'archive',
    ),
    photos: product.images.nodes,
    material: tagValue(product.tags, 'Material', ''),
    size: tagValue(product.tags, 'Size', ''),
    condition: tagValue(
      product.tags,
      'Condition',
      variant?.availableForSale ? 'Available' : 'Sold',
    ),
    dimensions: tagValue(product.tags, 'Dimensions', 'One of one'),
    handleDrop: tagValue(product.tags, 'Handle drop', ''),
    image: product.featuredImage?.url || '/images/saks-velvet-evening-bag.png',
    imageAlt: product.featuredImage?.altText || product.title,
    description:
      product.description ||
      'A one-of-one vintage piece selected by Trouvé for its beauty, character, and enduring appeal.',
    availableForSale: variant?.availableForSale ?? false,
    variantId: variant?.id,
  };
}

export async function getCatalogProduct(
  slug: string,
): Promise<Product | undefined> {
  const products = await getCatalogProducts();
  return products.find((product) => product.slug === slug);
}

export async function getCatalogProducts(): Promise<Product[]> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

  if (!domain || !token)
    return process.env.NODE_ENV === 'development' ? previewProducts : [];

  try {
    const items: Product[] = [];
    let after: string | null = null;
    do {
      const response = await fetch(
        `https://${domain}/api/2026-07/graphql.json`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': token,
          },
          body: JSON.stringify({
            query: storefrontQuery,
            variables: { first: 50, after },
          }),
          cache: 'no-store',
        },
      );

      if (!response.ok) throw new Error('Catalog unavailable');

      const payload = (await response.json()) as {
        data?: {
          products?: {
            nodes?: ShopifyProduct[];
            pageInfo?: { hasNextPage: boolean; endCursor: string | null };
          };
        };
      };
      const liveProducts = payload.data?.products?.nodes;

      if (!liveProducts) throw new Error('Catalog unavailable');
      items.push(...liveProducts.map(fromShopify));
      const page = payload.data?.products?.pageInfo;
      if (!page?.hasNextPage) break;
      if (!page.endCursor || page.endCursor === after)
        throw new Error('Invalid catalog cursor');
      after = page.endCursor;
    } while (after);
    return items;
  } catch {
    throw new Error('The collection could not be loaded. Please try again.');
  }
}

export async function getPublishedPolicies(): Promise<
  { title: string; url: string }[]
> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  if (!domain || !token) return [];
  try {
    const response = await fetch(
      'https://' + domain + '/api/2026-07/graphql.json',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': token,
        },
        body: JSON.stringify({
          query:
            '{ shop { privacyPolicy { title url } termsOfService { title url } } }',
        }),
      },
    );
    if (!response.ok) return [];
    type Policy = { title: string; url: string };
    const data = (await response.json()) as {
      data?: { shop?: Record<string, Policy | null> };
    };
    return Object.values(data.data?.shop ?? {}).filter(
      (p): p is Policy => !!p && p.url.startsWith('https://'),
    );
  } catch {
    return [];
  }
}
