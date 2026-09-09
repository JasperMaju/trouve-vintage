export type Product = {
  slug: string;
  title: string;
  label: string;
  era: string;
  category: string;
  price: number;
  currency: "USD";
  condition: string;
  dimensions: string;
  handleDrop: string;
  image: string;
  imageAlt: string;
  availableForSale?: boolean;
  variantId?: string;
};

export const products: Product[] = [
  {
    slug: "vintage-velvet-evening-bag-with-beaded-fringe",
    title: "Vintage Velvet Evening Bag with Beaded Fringe",
    label: "Saks Fifth Avenue",
    era: "Estimated 1990s",
    category: "Handbags",
    price: 115,
    currency: "USD",
    condition: "Excellent vintage condition",
    dimensions: '7" W × 8" H',
    handleDrop: '7½"',
    image: "/images/saks-velvet-evening-bag.png",
    imageAlt: "Multicolored velvet evening bag with black beaded fringe",
  },
];
