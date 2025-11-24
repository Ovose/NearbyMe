import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useTheme } from '@/constants/theme';
import { Screen } from '@/components/layout/Screen';
import { CategoryCard } from '@/components/feature/CategoryCard';
import { useInterests } from '@/hooks/useInterests';

export default function InterestsScreen() {
  const { colors, spacing, typography } = useTheme();
  const { categories, selectedInterests, isLoading, toggleInterest } = useInterests();

  const parentCategories = categories.filter((cat) => !cat.parent_id);
  const childCategories = categories.filter((cat) => cat.parent_id);

  const getCategoryWithChildren = (parentId: string) => {
    return childCategories.filter((cat) => cat.parent_id === parentId);
  };

  const renderItem = ({ item }: { item: any }) => {
    const children = getCategoryWithChildren(item.id);

    return (
      <View style={{ marginBottom: spacing.lg }}>
        <Text
          style={[
            typography.h3,
            {
              color: colors.text,
              marginBottom: spacing.md,
              paddingHorizontal: spacing.md,
            },
          ]}
        >
          {item.name}
        </Text>

        <View style={styles.categoryGrid}>
          {children.map((child) => (
            <View key={child.id} style={styles.categoryItem}>
              <CategoryCard
                category={child}
                isSelected={selectedInterests.includes(child.id)}
                onToggle={() => toggleInterest(child.id)}
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <Screen edges={['top']}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.lg,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text style={[typography.h2, { color: colors.text }]}>Мои интересы</Text>
          <Text
            style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}
          >
            Выберите категории товаров, которые вас интересуют
          </Text>
        </View>

        <FlatList
          data={parentCategories}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: spacing.md }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  categoryItem: {
    width: '50%',
    padding: 8,
  },
});
