// Product blueprint. categoryId links each product to a Category.id (one category, many products).
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number; // numeric rupees; the ₹ symbol is added only in the UI
  quantity: string; // pack size, e.g. "150 g" (NOT a cart count)
  image: string;
};

// Local mock data. Image URLs are TEMPORARY placeholder PNGs from placehold.co.
export const products: Product[] = [
  {
    id: 'p1',
    categoryId: '1',
    name: 'A5 Spiral Notebook',
    price: 60,
    quantity: '200 pages, ruled',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Notebook',
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Gel Pen Pack (Blue)',
    price: 50,
    quantity: 'Pack of 5',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Gel+Pens',
  },
  {
    id: 'p3',
    categoryId: '2',
    name: 'Roasted Masala Peanuts',
    price: 30,
    quantity: '150 g pouch',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Peanuts',
  },
  {
    id: 'p4',
    categoryId: '2',
    name: 'Instant Noodle Cup',
    price: 45,
    quantity: '70 g cup',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Noodles',
  },
  {
    id: 'p5',
    categoryId: '3',
    name: 'Scientific Calculator',
    price: 650,
    quantity: '1 unit',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Calculator',
  },
  {
    id: 'p6',
    categoryId: '3',
    name: 'USB Pen Drive 64 GB',
    price: 450,
    quantity: '1 unit',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Pen+Drive',
  },
  {
    id: 'p7',
    categoryId: '4',
    name: 'Steel Water Bottle',
    price: 349,
    quantity: '1 litre',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Bottle',
  },
  {
    id: 'p8',
    categoryId: '4',
    name: 'Insulated Coffee Mug',
    price: 299,
    quantity: '350 ml',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Mug',
  },
  {
    id: 'p9',
    categoryId: '5',
    name: 'Extension Board with 4 Sockets',
    price: 399,
    quantity: '2 m cable',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Extension',
  },
  {
    id: 'p10',
    categoryId: '5',
    name: 'Mesh Laundry Bag',
    price: 149,
    quantity: '1 bag',
    image: 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Laundry+Bag',
  },
];
