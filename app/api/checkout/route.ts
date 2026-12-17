import { canOpenCheckout, getCatalogProducts } from '@/lib/shopify';

const createCartMutation = `mutation Checkout($lines: [CartLineInput!]!) {
  cartCreate(input: {lines: $lines}) {
    cart {
      checkoutUrl
      totalQuantity
      lines(first: 50) {
        nodes {
          quantity
          merchandise { ... on ProductVariant { id } }
        }
      }
    }
    userErrors { message }
    warnings { message }
  }
}`;

function fail(message: string, status: number) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && new URL(request.url).origin !== origin)
    return fail('Please start checkout from your bag.', 403);
  const body = await request.json().catch(() => null);
  const ids =
    body && typeof body === 'object' && 'ids' in body ? body.ids : undefined;
  if (
    !Array.isArray(ids) ||
    !ids.length ||
    ids.length > 50 ||
    ids.some((id) => typeof id !== 'string') ||
    new Set(ids).size !== ids.length
  )
    return fail('Please review your bag.', 400);
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  if (!domain || !token)
    return fail('Checkout is temporarily unavailable.', 503);
  try {
    const [products, checkoutOpen] = await Promise.all([
      getCatalogProducts(),
      canOpenCheckout(),
    ]);
    if (!checkoutOpen)
      return fail(
        'Checkout is temporarily unavailable. Refresh your bag to inquire by email.',
        503,
      );
    if (
      !ids.every((id) =>
        products.some(
          (p) => p.variantId === id && p.availableForSale && !p.archived,
        ),
      )
    )
      return fail(
        'Availability has changed. Refresh your bag to review the pieces.',
        409,
      );
    const response = await fetch(
      'https://' + domain + '/api/2026-07/graphql.json',
      {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': token,
        },
        body: JSON.stringify({
          query: createCartMutation,
          variables: {
            lines: ids.map((merchandiseId) => ({ merchandiseId, quantity: 1 })),
          },
        }),
      },
    );
    if (!response.ok) throw new Error();
    const payload = (await response.json()) as {
      errors?: unknown[];
      data?: {
        cartCreate?: {
          userErrors: unknown[];
          warnings: unknown[];
          cart?: {
            checkoutUrl: string;
            totalQuantity: number;
            lines: {
              nodes: { quantity: number; merchandise: { id: string } }[];
            };
          };
        };
      };
    };
    const result = payload.data?.cartCreate;
    if (!result || payload.errors?.length) throw new Error();
    const cart = result.cart;
    if (
      !cart ||
      result.userErrors?.length ||
      result.warnings?.length ||
      cart?.totalQuantity !== ids.length ||
      !ids.every((id) =>
        cart?.lines.nodes.some(
          (line: { quantity: number; merchandise: { id: string } }) =>
            line.quantity === 1 && line.merchandise.id === id,
        ),
      )
    )
      return fail(
        'Shopify could not confirm every piece. Please review your bag.',
        409,
      );
    if (new URL(cart.checkoutUrl).protocol !== 'https:') throw new Error();
    return Response.json(
      { url: cart.checkoutUrl },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return fail('Checkout is temporarily unavailable. Please try again.', 503);
  }
}
