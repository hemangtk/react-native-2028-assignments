import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';

// ONE dynamic screen for every category: /category/1, /category/2, ...
export default function CategoryScreen() {
  // Read the [id] part of the URL. Route params are always strings.
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns the first matching category, or undefined if the ID is unknown.
  const category = categories.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      {/* Header title: category name, or 'Category' if not found */}
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.content}>
          <Text style={styles.heading}>{category.name}</Text>
          <Text style={styles.subText}>Category ID: {category.id}</Text>
          <Text style={styles.placeholder}>Products coming next…</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.subText}>No category exists with ID: {id ?? 'unknown'}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
  },
  placeholder: {
    fontSize: 15,
    color: '#1E3A8A',
    marginTop: 16,
  },
});
