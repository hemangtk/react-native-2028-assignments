// Category as used by the app. The database id is a number (bigint), but we store it
// as a string because Expo Router params (/category/[id]) are always strings.
export type Category = {
  id: string;
  name: string;
  image: string;
};
