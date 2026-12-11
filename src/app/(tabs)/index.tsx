import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import CategoryCard from '@/components/CategoryCard';
import type { Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

export default function HomeScreen() {
  // Hooks are called at the top level of the component.
  const router = useRouter();
  // Controlled input: the TextInput always shows the value stored in state.
  const [searchQuery, setSearchQuery] = useState('');

  // Categories now come from Supabase instead of a local array.
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Runs once when Home mounts (empty dependency array).
  useEffect(() => {
    // Missing .env → show a readable error instead of crashing.
    const client = supabase;
    if (!client) {
      setError(supabaseConfigError);
      setLoading(false);
      return;
    }

    // If the screen unmounts before the request finishes, ignore the late result.
    let cancelled = false;

    const loadCategories = async () => {
      const { data, error } = await client
        .from('category')
        .select('id, name, image') // only the columns the UI needs
        .order('id', { ascending: true });

      if (cancelled) return;

      if (error) {
        setError(error.message);
      } else {
        // Normalize: database id is a number → store it as a string for navigation.
        setCategoryList(
          (data ?? []).map((row) => ({ id: String(row.id), name: row.name, image: row.image })),
        );
      }
      setLoading(false);
    };

    loadCategories();

    // Cleanup function: runs when the screen unmounts.
    return () => {
      cancelled = true;
    };
  }, []);

  const clearSearch = () => {
    setSearchQuery('');
  };

  // Called by CategoryCard with the category that was tapped:
  // open the dynamic route /category/[id] with that category's ID.
  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    // SafeAreaView keeps content away from the notch / status bar.
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER: app identity + campus location */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>

          <View style={styles.openBadge}>
            <Text style={styles.openBadgeText}>Open till 10 PM</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationLabel}>Pickup at</Text>
            <Text style={styles.locationText}>North Campus · Student Activity Centre</Text>
          </View>
        </View>
      </View>

      {/* SEARCH (controlled with useState; preview only, no filtering yet) */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, pens, snacks, bottles..."
            placeholderTextColor="#94A3B8"
            accessibilityLabel="Search campus items"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            returnKeyType="search"
          />

          {/* Clear button only appears when there is something to clear */}
          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {searchQuery.trim().length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {searchQuery.trim()}</Text>
        )}
      </View>

      {/* SCROLLABLE CONTENT */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions —
            stationery, snacks, study gear, bottles and hostel room essentials.
          </Text>

          {/* Exactly one of: loading, error, empty, or the grid */}
          {loading ? (
            <View style={styles.statusBox}>
              <ActivityIndicator color="#1E3A8A" />
              <Text style={styles.statusText}>Loading categories…</Text>
            </View>
          ) : error ? (
            <View style={[styles.statusBox, styles.errorBox]}>
              <Text style={styles.errorTitle}>Could not load categories</Text>
              <Text style={styles.statusText}>{error}</Text>
            </View>
          ) : categoryList.length === 0 ? (
            <View style={styles.statusBox}>
              <Text style={styles.statusText}>No categories in the catalogue yet.</Text>
            </View>
          ) : (
            // Data-driven grid: one CategoryCard per fetched category
            <View style={styles.categoryGrid}>
              {categoryList.map((category) => (
                <View key={category.id} style={styles.categoryCell}>
                  <CategoryCard category={category} onPress={handleCategoryPress} />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // HEADER
  header: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBlock: {
    flex: 1,
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 14,
    color: '#BFDBFE',
    marginTop: 2,
  },
  openBadge: {
    backgroundColor: '#F59E0B',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 8,
  },
  openBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationDetails: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: '#BFDBFE',
  },
  locationText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // SEARCH
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    fontSize: 16,
    color: '#64748B',
  },
  searchPreview: {
    fontSize: 14,
    color: '#475569',
    marginTop: 10,
  },

  // CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  categorySection: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionIntro: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginTop: 6,
    marginBottom: 16,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    rowGap: 18,
  },
  statusBox: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#B91C1C',
  },
  statusText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginTop: 8,
  },
  categoryCell: {
    width: '33.333%', // 3 columns
    paddingHorizontal: 6,
  },
});
