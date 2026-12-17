// The assignment demo supplies the same fields as Shopify's Storefront API.
const pieces = [
  {
    handle: 'missoni-textured-plaid-wool-blend-jacket',
    title: 'Missoni Textured Plaid Wool Blend Jacket',
    vendor: 'Missoni',
    price: '425.00',
    photos: ['/demo-assets/missoni1.jpeg', '/demo-assets/missoni2.jpeg'],
    tags: ['Material: Wool blend'],
  },
  {
    handle: 'vintage-velvet-evening-bag-with-beaded-fringe',
    title: 'Vintage Velvet Evening Bag with Beaded Fringe',
    vendor: 'Saks Fifth Avenue',
    price: '115.00',
    photos: ['/images/saks-velvet-evening-bag.png'],
    tags: ['Era: Estimated 1990s', 'Dimensions: 7" W × 8" H'],
  },
  {
    handle: 'ralph-lauren-leather-jacket',
    title: 'Ralph Lauren Leather Jacket',
    vendor: 'Ralph Lauren',
    price: '0.00',
    photos: ['/demo-assets/ralph0.jpeg'],
    tags: ['archive'],
  },
];

export function installDemoCatalog() {
  const host = 'trouve-demo.invalid';
  process.env.SHOPIFY_STORE_DOMAIN = host;
  process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = 'local-sample';
  const catalog = pieces.map((piece, index) => {
    const images = piece.photos.map((url) => ({ url, altText: piece.title }));
    const price = { amount: piece.price, currencyCode: 'USD' };
    return {
      handle: piece.handle,
      title: piece.title,
      vendor: piece.vendor,
      productType: 'Vintage',
      descriptionHtml: '<p>Sample listing for the class demonstration.</p>',
      tags: piece.tags,
      images: { nodes: images },
      featuredImage: images[0],
      priceRange: { minVariantPrice: price },
      variants: {
        nodes: [
          {
            id: 'demo-' + (index + 1),
            price,
            availableForSale: !piece.tags.includes('archive'),
          },
        ],
      },
    };
  });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.hostname !== host) return originalFetch(input, options);
    if (url.pathname === '/')
      return new Response('<form action="/password"></form>');
    const query = JSON.parse(options?.body || '{}').query || '';
    if (query.includes('CatalogProducts')) {
      return Response.json({
        data: {
          products: {
            nodes: catalog,
            pageInfo: { hasNextPage: false, endCursor: null },
          },
        },
      });
    }
    if (query.includes('shippingPolicy'))
      return Response.json({ data: { shop: {} } });
    return new Response('Demo checkout is closed', { status: 503 });
  };
}
