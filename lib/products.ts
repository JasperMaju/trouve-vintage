export type Product = {
  slug: string;
  title: string;
  label: string;
  era: string;
  category: string;
  price: number;
  currency: string;
  archived?: boolean;
  photos?: { url: string; altText: string | null }[];
  material?: string;
  size?: string;
  condition: string;
  dimensions: string;
  handleDrop: string;
  image: string;
  imageAlt: string;
  description: string;
  availableForSale?: boolean;
  variantId?: string;
};

export const products: Product[] = [
  {
    slug: 'vintage-velvet-evening-bag-with-beaded-fringe',
    title: 'Vintage Velvet Evening Bag with Beaded Fringe',
    label: 'Saks Fifth Avenue',
    era: 'Estimated 1990s',
    category: 'Handbags',
    price: 115,
    currency: 'USD',
    condition: 'Perfect condition',
    dimensions: '7" W × 8" H',
    handleDrop: '7½"',
    image: '/images/saks-velvet-evening-bag.png',
    imageAlt: 'Multicolored velvet evening bag with black beaded fringe',
    description:
      'A richly textured Saks Fifth Avenue evening bag from the 1990s, finished with multicolored velvet striping and a dense sweep of black beaded fringe. A singular piece for evenings, events, and collectors of expressive vintage accessories.',
  },
];
