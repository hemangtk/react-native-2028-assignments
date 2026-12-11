import type { Category } from '@/types/category';

// TEMPORARY (Assignment 9 checkpoint): Home now loads categories from Supabase, but the
// Category screen still uses these local arrays until Assignment 10.
// The IDs below match the IDs database/seed.sql produces on a fresh project
// (check with: select id, name from public.category order by id;). If yours differ,
// change the ids here and the categoryId values in products.ts to match.
// Image URLs are TEMPORARY placeholder PNGs from placehold.co.
export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Stationery',
  },
  {
    id: '2',
    name: 'Late-Night Snacks',
    image: 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Snacks',
  },
  {
    id: '3',
    name: 'Study Gear',
    image: 'https://placehold.co/300x300/047857/FFFFFF/png?text=Study+Gear',
  },
  {
    id: '4',
    name: 'Bottles & Mugs',
    image: 'https://placehold.co/300x300/0E7490/FFFFFF/png?text=Bottles',
  },
  {
    id: '5',
    name: 'Hostel Room Essentials',
    image: 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Room',
  },
  // Test category with ZERO products on purpose: demonstrates the FlatList empty state.
  {
    id: '6',
    name: 'Lab Safety Gear',
    image: 'https://placehold.co/300x300/B91C1C/FFFFFF/png?text=Lab+Safety',
  },
];
