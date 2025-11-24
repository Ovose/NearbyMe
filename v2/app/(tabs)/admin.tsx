import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/constants/theme';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { AdminPOIForm } from '@/components/feature/AdminPOIForm';
import { useLocation } from '@/hooks/useLocation';
import { useInterests } from '@/hooks/useInterests';
import { createPOI, deletePOI } from '@/services/adminService';
import { useAlert } from '@/template';
import { PointOfInterest } from '@/types';

export default function AdminScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const { showAlert } = useAlert();
  const { pointsOfInterest, userLocation, refreshLocation } = useLocation();
  const { categories } = useInterests();
  const [showForm, setShowForm] = useState(false);

  const handleCreatePOI = async (input: any) => {
    const { data, error } = await createPOI(input);

    if (error) {
      showAlert('Ошибка', error);
      return;
    }

    showAlert('Успешно', `Точка "${input.name}" создана`);
    setShowForm(false);
    await refreshLocation();
  };

  const handleDeletePOI = (poi: PointOfInterest) => {
    Alert.alert(
      'Удалить точку?',
      `Вы уверены, что хотите удалить "${poi.name}"?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            const { error } = await deletePOI(poi.id);
            if (error) {
              showAlert('Ошибка', error);
              return;
            }
            showAlert('Удалено', `Точка "${poi.name}" удалена`);
            await refreshLocation();
          },
        },
      ]
    );
  };

  const renderPOIItem = ({ item }: { item: PointOfInterest }) => (
    <View
      style={[
        styles.poiCard,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.md,
          padding: spacing.md,
          marginBottom: spacing.md,
          borderLeftWidth: 4,
          borderLeftColor: item.category?.color || colors.primary,
        },
      ]}
    >
      <View style={styles.poiHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.bodyBold, { color: colors.text }]}>
            {item.name}
          </Text>
          <Text
            style={[
              typography.caption,
              {
                color: item.category?.color || colors.primary,
                marginTop: spacing.xs,
              },
            ]}
          >
            {item.category?.name}
          </Text>
        </View>
        <TouchableOpacity onPress={() => handleDeletePOI(item)}>
          <MaterialIcons name="delete" size={24} color={colors.error} />
        </TouchableOpacity>
      </View>

      <View style={[styles.poiRow, { marginTop: spacing.sm }]}>
        <MaterialIcons name="place" size={16} color={colors.textSecondary} />
        <Text
          style={[
            typography.caption,
            {
              color: colors.textSecondary,
              marginLeft: spacing.xs,
              flex: 1,
            },
          ]}
        >
          {item.address}
        </Text>
      </View>

      <View style={[styles.poiRow, { marginTop: spacing.xs }]}>
        <MaterialIcons
          name="location-on"
          size={16}
          color={colors.textSecondary}
        />
        <Text
          style={[
            typography.small,
            { color: colors.textTertiary, marginLeft: spacing.xs },
          ]}
        >
          {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
        </Text>
      </View>
    </View>
  );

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
          <View>
            <Text style={[typography.h2, { color: colors.text }]}>
              Админ-панель
            </Text>
            <Text
              style={[
                typography.body,
                { color: colors.textSecondary, marginTop: spacing.xs },
              ]}
            >
              Управление точками интереса
            </Text>
          </View>

          <Button
            title="Добавить точку"
            onPress={() => setShowForm(true)}
            style={{ marginTop: spacing.md }}
          />
        </View>

        <View style={styles.stats}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                marginHorizontal: spacing.md,
                marginTop: spacing.md,
              },
            ]}
          >
            <MaterialIcons name="place" size={32} color={colors.primary} />
            <Text
              style={[
                typography.h1,
                { color: colors.text, marginTop: spacing.sm },
              ]}
            >
              {pointsOfInterest.length}
            </Text>
            <Text
              style={[typography.caption, { color: colors.textSecondary }]}
            >
              Всего точек
            </Text>
          </View>
        </View>

        <FlatList
          data={pointsOfInterest}
          renderItem={renderPOIItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.md }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons
                name="add-location"
                size={64}
                color={colors.textTertiary}
              />
              <Text
                style={[
                  typography.body,
                  {
                    color: colors.textSecondary,
                    marginTop: spacing.md,
                    textAlign: 'center',
                  },
                ]}
              >
                Нет точек интереса
              </Text>
              <Text
                style={[
                  typography.caption,
                  {
                    color: colors.textTertiary,
                    marginTop: spacing.sm,
                    textAlign: 'center',
                  },
                ]}
              >
                Нажмите "Добавить точку" для создания
              </Text>
            </View>
          }
        />

        <Modal
          visible={showForm}
          animationType="slide"
          transparent
          onRequestClose={() => setShowForm(false)}
        >
          <View style={styles.modalOverlay}>
            <AdminPOIForm
              categories={categories}
              userLocation={userLocation}
              onSubmit={handleCreatePOI}
              onCancel={() => setShowForm(false)}
            />
          </View>
        </Modal>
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
  stats: {
    flexDirection: 'row',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  poiCard: {
    overflow: 'hidden',
  },
  poiHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  poiRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
});
