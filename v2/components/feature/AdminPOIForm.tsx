import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/constants/theme';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Category, CreatePOIInput } from '@/types';

interface AdminPOIFormProps {
  categories: Category[];
  userLocation: { latitude: number; longitude: number } | null;
  onSubmit: (input: CreatePOIInput) => Promise<void>;
  onCancel: () => void;
}

export function AdminPOIForm({
  categories,
  userLocation,
  onSubmit,
  onCancel,
}: AdminPOIFormProps) {
  const { colors, spacing, typography, borderRadius } = useTheme();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [latitude, setLatitude] = useState(
    userLocation?.latitude.toString() || ''
  );
  const [longitude, setLongitude] = useState(
    userLocation?.longitude.toString() || ''
  );
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const childCategories = categories.filter((cat) => cat.parent_id);

  const selectedCategory = categories.find((cat) => cat.id === categoryId);

  const handleSubmit = async () => {
    if (!name || !address || !categoryId || !latitude || !longitude) {
      return;
    }

    setIsSubmitting(true);
    await onSubmit({
      name,
      address,
      category_id: categoryId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description: description || undefined,
      phone: phone || undefined,
    });
    setIsSubmitting(false);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.lg,
          padding: spacing.lg,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[typography.h3, { color: colors.text }]}>
          Добавить точку интереса
        </Text>
        <TouchableOpacity onPress={onCancel}>
          <MaterialIcons name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.form}
        showsVerticalScrollIndicator={false}
      >
        <Input
          label="Название *"
          value={name}
          onChangeText={setName}
          placeholder="Магазин АвтоДеталь"
          style={{ marginBottom: spacing.md }}
        />

        <Input
          label="Адрес *"
          value={address}
          onChangeText={setAddress}
          placeholder="ул. Ленина, 15"
          style={{ marginBottom: spacing.md }}
        />

        <View style={{ marginBottom: spacing.md }}>
          <Text
            style={[
              typography.caption,
              { color: colors.textSecondary, marginBottom: spacing.xs },
            ]}
          >
            Категория *
          </Text>
          <TouchableOpacity
            style={[
              styles.categoryButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: borderRadius.sm,
                padding: spacing.md,
              },
            ]}
            onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          >
            <Text
              style={[
                typography.body,
                {
                  color: selectedCategory ? colors.text : colors.textTertiary,
                  flex: 1,
                },
              ]}
            >
              {selectedCategory?.name || 'Выберите категорию'}
            </Text>
            <MaterialIcons
              name={showCategoryPicker ? 'expand-less' : 'expand-more'}
              size={24}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {showCategoryPicker && (
            <View
              style={[
                styles.categoryList,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: borderRadius.sm,
                  marginTop: spacing.xs,
                },
              ]}
            >
              {childCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem,
                    {
                      padding: spacing.sm,
                      backgroundColor:
                        categoryId === cat.id
                          ? `${cat.color}20`
                          : 'transparent',
                    },
                  ]}
                  onPress={() => {
                    setCategoryId(cat.id);
                    setShowCategoryPicker(false);
                  }}
                >
                  <MaterialIcons
                    name={cat.icon as any}
                    size={20}
                    color={cat.color}
                  />
                  <Text
                    style={[
                      typography.body,
                      { color: colors.text, marginLeft: spacing.sm },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <Input
          label="Широта *"
          value={latitude}
          onChangeText={setLatitude}
          placeholder="55.751244"
          keyboardType="numeric"
          style={{ marginBottom: spacing.md }}
        />

        <Input
          label="Долгота *"
          value={longitude}
          onChangeText={setLongitude}
          placeholder="37.618423"
          keyboardType="numeric"
          style={{ marginBottom: spacing.md }}
        />

        <Input
          label="Описание"
          value={description}
          onChangeText={setDescription}
          placeholder="Широкий ассортимент товаров"
          multiline
          numberOfLines={3}
          style={{ marginBottom: spacing.md }}
        />

        <Input
          label="Телефон"
          value={phone}
          onChangeText={setPhone}
          placeholder="+7 495 123-45-67"
          keyboardType="phone-pad"
          style={{ marginBottom: spacing.lg }}
        />

        <Button
          title="Создать точку"
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={
            !name || !address || !categoryId || !latitude || !longitude
          }
          style={{ marginBottom: spacing.sm }}
        />

        <Button
          title="Отмена"
          onPress={onCancel}
          variant="outline"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  form: {
    maxHeight: 500,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  categoryList: {
    borderWidth: 1,
    maxHeight: 200,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
