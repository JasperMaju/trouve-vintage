import { products as previewProducts, type Product } from '@/lib/products';

const storefrontQuery = `
  query CatalogProducts($first: Int!) {
    products(first: $first, sortKey: CREATED_AT, reverse: true) {
      nodes {
        handle
        title
        vendor
        productType
        description
        tags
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
  featuredImage: { url: string; altText: string | null } | null;
  priceRange: {
    minVariantPrice: { amount: string; currencyCode: string };
  };
  variants: {
    nodes: Array<{ id: string; availableForSale: boolean }>;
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
    price: Number(product.priceRange.minVariantPrice.amount),
    currency: 'USD',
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

  if (!domain || !token) return previewProducts;

  try {
    const response = await fetch(`https://${domain}/api/2026-07/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': token,
      },
      body: JSON.stringify({
        query: storefrontQuery,
        variables: { first: 50 },
      }),
      cache: 'no-store',
    });

    if (!response.ok) return previewProducts;

    const payload = (await response.json()) as {
      data?: { products?: { nodes?: ShopifyProduct[] } };
    };
    const liveProducts = payload.data?.products?.nodes;

    // Keep the design preview visible while all launch products are drafts.
    return liveProducts?.length
      ? liveProducts.map(fromShopify)
      : previewProducts;
  } catch {
    return previewProducts;
  }
}
