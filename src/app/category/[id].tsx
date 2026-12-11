import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// One grid cell: a real product, or null for the invisible layout-only spacer.
type GridItem = { key: string; product: Product | null };

// ONE dynamic screen for every category: /category/1, /category/2, ...
export default function CategoryScreen() {
  // Read the [id] part of the URL. Route params are always strings.
  const { id } = useLocalSearchParams<{ id: string }>();

  const [category, setCategory] = useState<Category | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Runs on mount AND whenever the route id changes ([id] dependency).
  useEffect(() => {
    // Reset old data so the previous category is never shown under the new id.
    setCategory(null);
    setCategoryProducts([]);
    setError('');
    setLoading(true);

    const client = supabase;
    if (!client) {
      setError(supabaseConfigError);
      setLoading(false);
      return;
    }

    // Database ids are whole numbers. Anything else (e.g. /category/abc) cannot exist,
    // so we show "Category not found" without sending a query.
    if (typeof id !== 'string' || !/^\d{1,18}$/.test(id)) {
      setLoading(false);
      return;
    }

    // Stale-response guard: if id changes (or we leave) before the requests finish,
    // the old responses are ignored.
    let cancelled = false;

    const loadCategory = async () => {
      // The two queries don't depend on each other → run them at the same time.
      const [categoryResult, productResult] = await Promise.all([
        client.from('category').select('id, name, image').eq('id', id).maybeSingle(),
        client
          .from('products')
          .select('id, name, image, category_id, quantity, price')
          .eq('category_id', id) // filtered on the server, not with a local .filter()
          .order('id', { ascending: true }),
      ]);

      if (cancelled) return;

      if (categoryResult.error) {
        setError(`Category request failed: ${categoryResult.error.message}`);
      } else if (productResult.error) {
        setError(`Products request failed: ${productResult.error.message}`);
      } else {
        // maybeSingle: one row → object, zero rows → null (= category not found).
        const row = categoryResult.data;
        setCategory(row ? { id: String(row.id), name: row.name, image: row.image } : null);

        // Normalize ids to strings and price to a number.
        setCategoryProducts(
          (productResult.data ?? []).map((item) => ({
            id: String(item.id),
            name: item.name,
            image: item.image,
            category_id: String(item.category_id),
            quantity: item.quantity,
            price: Number(item.price),
          })),
        );
      }
      setLoading(false);
    };

    loadCategory();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Placeholder only: no cart state, counters, storage or database writes.
  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) can be added once the cart is ready.`);
  };

  // Layout only: with an odd number of products, add ONE invisible spacer cell so the
  // last card keeps half width instead of stretching. It is never a database product.
  const gridItems: GridItem[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'spacer', product: null });
  }

  // 1) Loading
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.subText}>Loading products…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 2) Request failed (network, permissions, missing .env)
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={[styles.centerBox, styles.errorBox]}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.subText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 3) Unknown id → a separate "not found" view (no FlatList at all).
  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={[styles.centerBox, styles.notFound]}>
          <Text style={styles.notFoundIcon}>🔎</Text>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.subText}>No category exists with ID: {id ?? 'unknown'}</Text>
          <Text style={styles.subText}>Go back and pick a category from Home.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 4) Valid category: products grid, or ListEmptyComponent when it has none.
  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={gridItems}
        keyExtractor={(item) => item.key}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          // Every cell (real or spacer) has the same flex: 1 wrapper → equal widths.
          <View style={styles.productWrapper}>
            {item.product && <ProductCard product={item.product} onAdd={handleAdd} />}
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>{category.name}</Text>
            {/* Count real products only — never the spacer cell */}
            <Text style={styles.subText}>{categoryProducts.length} products available</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No products here yet</Text>
            <Text style={styles.subText}>
              {category.name} is a valid category, but it has no items in stock right now.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  subText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },
  // Style for each row of 2 cards (only allowed when numColumns > 1).
  row: {
    gap: 12,
    marginBottom: 12,
  },
  // Each cell takes an equal share of the row; minWidth: 0 stops long text from widening it.
  productWrapper: {
    flex: 1,
    minWidth: 0,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorBox: {
    backgroundColor: '#FFFBEB',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#B45309',
  },
  emptyBox: {
    alignItems: 'center',
    padding: 24,
    marginTop: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  notFound: {
    backgroundColor: '#FEF2F2',
  },
  notFoundIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
});
