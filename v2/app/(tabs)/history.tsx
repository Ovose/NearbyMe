import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/constants/theme';
import { Screen } from '@/components/layout/Screen';
import { useAuth } from '@/template';
import { fetchNotificationHistory } from '@/services/poiService';

export default function HistoryScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;

    setIsLoading(true);
    const { data, error } = await fetchNotificationHistory(user.id);
    if (data) {
      setHistory(data);
    }
    setIsLoading(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) {
      return `${diffMins} мин назад`;
    }

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) {
      return `${diffHours} ч назад`;
    }

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} дн назад`;
  };

  const renderItem = ({ item }: { item: any }) => {
    const poi = item.point_of_interest;
    if (!poi) return null;

    return (
      <View
        style={[
          styles.historyCard,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.md,
            padding: spacing.md,
            marginBottom: spacing.md,
            borderLeftWidth: 4,
            borderLeftColor: poi.category?.color || colors.primary,
          },
        ]}
      >
        <View style={styles.historyHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyBold, { color: colors.text }]}>{poi.name}</Text>
            <Text
              style={[
                typography.caption,
                { color: poi.category?.color || colors.primary, marginTop: spacing.xs },
              ]}
            >
              {poi.category?.name}
            </Text>
          </View>
          <View style={styles.distanceBadge}>
            <MaterialIcons name="location-on" size={16} color={colors.textSecondary} />
            <Text
              style={[
                typography.small,
                { color: colors.textSecondary, marginLeft: 4 },
              ]}
            >
              {Math.round(item.distance)}м
            </Text>
          </View>
        </View>

        <View style={[styles.historyRow, { marginTop: spacing.sm }]}>
          <MaterialIcons name="place" size={16} color={colors.textSecondary} />
          <Text
            style={[
              typography.caption,
              { color: colors.textSecondary, marginLeft: spacing.xs, flex: 1 },
            ]}
          >
            {poi.address}
          </Text>
        </View>

        <Text
          style={[
            typography.small,
            { color: colors.textTertiary, marginTop: spacing.sm },
          ]}
        >
          {formatDate(item.created_at)}
        </Text>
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
          <Text style={[typography.h2, { color: colors.text }]}>История уведомлений</Text>
          <Text
            style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}
          >
            Места, которые вы недавно посещали
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : history.length === 0 ? (
          <View style={styles.centerContainer}>
            <MaterialIcons name="notifications-none" size={64} color={colors.textTertiary} />
            <Text
              style={[
                typography.body,
                { color: colors.textSecondary, marginTop: spacing.md, textAlign: 'center' },
              ]}
            >
              Пока нет уведомлений
            </Text>
            <Text
              style={[
                typography.caption,
                {
                  color: colors.textTertiary,
                  marginTop: spacing.sm,
                  textAlign: 'center',
                  paddingHorizontal: spacing.xl,
                },
              ]}
            >
              Когда вы будете проходить рядом с интересными местами, они появятся здесь
            </Text>
          </View>
        ) : (
          <FlatList
            data={history}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: spacing.md }}
            showsVerticalScrollIndicator={false}
          />
        )}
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyCard: {
    overflow: 'hidden',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
