import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/constants/theme';
import { Category } from '@/types';

interface CategoryCardProps {
  category: Category;
  isSelected: boolean;
  onToggle: () => void;
}

export function CategoryCard({ category, isSelected, onToggle }: CategoryCardProps) {
  const { colors, spacing, borderRadius, typography } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: isSelected ? category.color : colors.surface,
          borderColor: isSelected ? category.color : colors.border,
          borderRadius: borderRadius.md,
          padding: spacing.md,
        },
      ]}
      onPress={onToggle}
    >
      <View style={styles.content}>
        <MaterialIcons
          name={category.icon as any}
          size={24}
          color={isSelected ? '#ffffff' : colors.text}
        />
        <Text
          style={[
            typography.bodyBold,
            {
              color: isSelected ? '#ffffff' : colors.text,
              marginLeft: spacing.sm,
              flex: 1,
            },
          ]}
          numberOfLines={2}
        >
          {category.name}
        </Text>
        {isSelected && (
          <MaterialIcons name="check-circle" size={20} color="#ffffff" />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
