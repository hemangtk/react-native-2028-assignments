// Product as used by the app (matches the public.products columns we select).
// id and category_id are bigint numbers in the database; we store them as strings.
// price is numeric in PostgreSQL and may arrive as a string, so we convert it with Number().
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // → Category.id
  quantity: string; // pack size, e.g. "150 g"
  price: number; // rupees; ₹ is added only in the UI
};
