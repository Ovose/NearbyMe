import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useTheme } from '@/constants/theme';
import { Screen } from '@/components/layout/Screen';
import { useAuth, useAlert } from '@/template';
import { useLocation } from '@/hooks/useLocation';
import { useAdmin } from '@/hooks/useAdmin';
import { Button } from '@/components/ui/Button';

export default function ProfileScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const { user, logout } = useAuth();
  const { showAlert } = useAlert();
  const { notificationRadius, updateNotificationRadius } = useLocation();
  const { isAdmin } = useAdmin();
  const [localRadius, setLocalRadius] = useState(notificationRadius);

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) {
      showAlert('Ошибка', error);
    }
  };

  const handleRadiusChange = (value: number) => {
    setLocalRadius(Math.round(value));
  };

  const handleRadiusSave = () => {
    updateNotificationRadius(localRadius);
    showAlert('Сохранено', `Радиус уведомлений: ${localRadius}м`);
  };

  return (
    <Screen edges={['top']}>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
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
          <Text style={[typography.h2, { color: colors.text }]}>Профиль</Text>
        </View>

        <View style={{ padding: spacing.md }}>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                padding: spacing.lg,
                marginBottom: spacing.lg,
              },
            ]}
          >
            <View style={styles.userInfo}>
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: borderRadius.full,
                  },
                ]}
              >
                <MaterialIcons name="person" size={32} color="#ffffff" />
              </View>
              <View style={{ marginLeft: spacing.md, flex: 1 }}>
                <Text style={[typography.h3, { color: colors.text }]}>
                  {user?.username || 'Пользователь'}
                </Text>
                <Text
                  style={[
                    typography.body,
                    { color: colors.textSecondary, marginTop: spacing.xs },
                  ]}
                >
                  {user?.email}
                </Text>
                {isAdmin && (
                  <View
                    style={[
                      {
                        backgroundColor: `${colors.primary}20`,
                        paddingHorizontal: spacing.sm,
                        paddingVertical: spacing.xs,
                        borderRadius: borderRadius.sm,
                        marginTop: spacing.xs,
                        alignSelf: 'flex-start',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.small,
                        { color: colors.primary, fontWeight: '600' },
                      ]}
                    >
                      Администратор
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {!isAdmin && (
              <View
                style={[
                  {
                    backgroundColor: `${colors.warning}20`,
                    padding: spacing.md,
                    borderRadius: borderRadius.sm,
                    marginTop: spacing.md,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <MaterialIcons
                    name="info"
                    size={20}
                    color={colors.warning}
                    style={{ marginRight: spacing.sm }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        typography.caption,
                        { color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
                      ]}
                    >
                      Как стать администратором:
                    </Text>
                    <Text style={[typography.small, { color: colors.textSecondary }]}>
                      1. Откройте Cloud панель (кнопка справа вверху)
                      {`
`}2. Перейдите в Data → user_profiles
                      {`
`}3. Найдите свой email и измените role на admin
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                padding: spacing.lg,
                marginBottom: spacing.lg,
              },
            ]}
          >
            <Text style={[typography.h3, { color: colors.text, marginBottom: spacing.md }]}>
              Радиус уведомлений
            </Text>

            <View style={styles.radiusDisplay}>
              <MaterialIcons name="location-on" size={24} color={colors.primary} />
              <Text
                style={[
                  typography.h2,
                  { color: colors.primary, marginLeft: spacing.sm },
                ]}
              >
                {localRadius}м
              </Text>
            </View>

            <Slider
              style={styles.slider}
              minimumValue={50}
              maximumValue={500}
              step={10}
              value={localRadius}
              onValueChange={handleRadiusChange}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />

            <View style={styles.radiusLabels}>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                50м
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                500м
              </Text>
            </View>

            {localRadius !== notificationRadius && (
              <Button
                title="Сохранить радиус"
                onPress={handleRadiusSave}
                style={{ marginTop: spacing.md }}
              />
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                padding: spacing.lg,
                marginBottom: spacing.lg,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialIcons name="info" size={24} color={colors.textSecondary} />
              <Text
                style={[
                  typography.bodyBold,
                  { color: colors.text, marginLeft: spacing.md },
                ]}
              >
                О приложении
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          <Button
            title="Выйти"
            onPress={handleLogout}
            variant="outline"
            style={{ marginTop: spacing.md }}
          />
        </View>
      </ScrollView>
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
  card: {
    overflow: 'hidden',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radiusDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  radiusLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
