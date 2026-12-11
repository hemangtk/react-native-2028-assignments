import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

// ONE dynamic screen for every category: /category/1, /category/2, ...
export default function CategoryScreen() {
  // Read the [id] part of the URL. Route params are always strings.
  const { id } = useLocalSearchParams<{ id: string }>();

  // find → ONE category (or undefined); filter → ALL products of this category.
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Placeholder only: no cart state, counters or storage.
  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) can be added once the cart is ready.`);
  };

  // Case 1: unknown ID → a separate "not found" view (no FlatList at all).
  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🔎</Text>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.subText}>No category exists with ID: {id ?? 'unknown'}</Text>
          <Text style={styles.subText}>Go back and pick a category from Home.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Case 2 (products) and Case 3 (valid category, zero products) are handled by FlatList.
  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.productWrapper}>
            <ProductCard product={item} onAdd={handleAdd} />
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>{category.name}</Text>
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
  // Each cell takes an equal share of the row.
  productWrapper: {
    flex: 1,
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FEF2F2',
  },
  notFoundIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
});
