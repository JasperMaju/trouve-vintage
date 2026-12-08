import { products as previewProducts, type Product } from '@/lib/products';
import { Parser } from 'htmlparser2';

const storefrontQuery = `
  query CatalogProducts($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        handle
        title
        vendor
        productType
        descriptionHtml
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
  descriptionHtml: string;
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

// Keep Shopify's paragraph and measurement breaks while rendering only text.
function plainText(html: string) {
  let text = '';
  let hidden = false;
  const parser = new Parser({
    onopentag(name) {
      if (name === 'script' || name === 'style') hidden = true;
      if (name === 'br' || name === 'li') text += '\n';
    },
    ontext(value) {
      if (!hidden) text += value.replace(/\s+/g, ' ');
    },
    onclosetag(name) {
      if (name === 'script' || name === 'style') hidden = false;
      if (['p', 'div', 'ul', 'ol', 'blockquote'].includes(name)) text += '\n\n';
      if (/^h[1-6]$/.test(name) || name === 'tr') text += '\n';
    },
  });
  parser.end(html);
  return text
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function productDescription(product: ShopifyProduct) {
  // Suppress the draft instruction only while the original wording is present.
  const description = plainText(product.descriptionHtml).replace(
    'Vintage condition; any notable signs of wear should be described individually.',
    'Vintage condition.',
  );
  if (product.images.nodes.length > 1) return description;
  return description.replace(
    'All subsequent images are photographs of the actual item. Please refer to these photographs for the most accurate representation of its color, texture, details, and condition.',
    'Please contact us for photographs of the actual piece before ordering.',
  );
}

function fromShopify(product: ShopifyProduct): Product {
  const variant = product.variants.nodes[0];
  const vendor = product.vendor.trim();

  return {
    slug: product.handle,
    title: product.title,
    label: vendor && !/^my store$/i.test(vendor) ? vendor : 'Trouvé Vintage',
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
    condition: tagValue(product.tags, 'Condition', ''),
    dimensions: tagValue(product.tags, 'Dimensions', ''),
    handleDrop: tagValue(product.tags, 'Handle drop', ''),
    image: product.featuredImage?.url || product.images.nodes[0]?.url || '',
    imageAlt: product.featuredImage?.altText || product.title,
    description: productDescription(product),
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
      items.push(
        ...liveProducts.map(fromShopify).filter((product) => product.image),
      );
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

export async function canOpenCheckout() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  if (!domain) return false;
  // A locked Shopify store still issues valid cart URLs that lead to signup.
  try {
    const response = await fetch(`https://${domain}/`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok || /\/password\/?$/.test(new URL(response.url).pathname))
      return false;
    // Some hosting proxies follow the redirect and report the original URL.
    const html = await response.text();
    return (
      !!html &&
      !/shopify-section-password-footer|storefront_password|action=["']\/password["']/i.test(
        html,
      )
    );
  } catch {
    return false;
  }
}

type PublishedPolicies = {
  shippingPolicy?: { body: string } | null;
  refundPolicy?: { body: string } | null;
  privacyPolicy?: { title: string; url: string } | null;
  termsOfService?: { title: string; url: string } | null;
};

export async function getPublishedPolicies() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  if (!domain || !token) return null;
  try {
    const response = await fetch(
      'https://' + domain + '/api/2026-07/graphql.json',
      {
        method: 'POST',
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': token,
        },
        body: JSON.stringify({
          query: `{ shop {
            shippingPolicy { body }
            refundPolicy { body }
            privacyPolicy { title url }
            termsOfService { title url }
          } }`,
        }),
      },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      data?: { shop?: PublishedPolicies };
    };
    const shop = data.data?.shop;
    if (!shop) return null;
    return {
      shipping: plainText(shop.shippingPolicy?.body ?? ''),
      returns: plainText(shop.refundPolicy?.body ?? ''),
      links: [shop.privacyPolicy, shop.termsOfService].filter(
        (p): p is { title: string; url: string } =>
          !!p?.url.startsWith('https://'),
      ),
    };
  } catch {
    return null;
  }
}
