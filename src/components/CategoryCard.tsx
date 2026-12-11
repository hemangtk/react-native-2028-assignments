import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  // The parent decides what happens on press; the card only reports which category was tapped.
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  // If the remote image fails to load, show the first letter instead (simple fallback).
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}>
      <View style={styles.imageContainer}>
        {imageFailed ? (
          <View style={styles.fallback}>
            <Text style={styles.fallbackText}>{category.name.charAt(0)}</Text>
          </View>
        ) : (
          <Image
            source={{ uri: category.image }}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={category.name}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
  },
  fallbackText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
    textAlign: 'center',
    marginTop: 8,
  },
});
