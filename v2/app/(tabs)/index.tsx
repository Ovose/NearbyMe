import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/constants/theme';
import { Screen } from '@/components/layout/Screen';
import { useLocation } from '@/hooks/useLocation';
import { Button } from '@/components/ui/Button';

let MapView: any;
let Marker: any;
let Circle: any;
let PROVIDER_GOOGLE: any;

if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Circle = Maps.Circle;
  PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
}

export default function MapScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const {
    userLocation,
    pointsOfInterest,
    hasLocationPermission,
    isLoading,
    requestPermission,
    notificationRadius,
  } = useLocation();

  const [selectedPOI, setSelectedPOI] = useState<string | null>(null);

  if (!hasLocationPermission) {
    return (
      <Screen edges={['top']}>
        <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
          <MaterialIcons name="location-off" size={64} color={colors.textTertiary} />
          <Text
            style={[
              typography.h3,
              { color: colors.text, marginTop: spacing.lg, textAlign: 'center' },
            ]}
          >
            Необходим доступ к геолокации
          </Text>
          <Text
            style={[
              typography.body,
              {
                color: colors.textSecondary,
                marginTop: spacing.sm,
                textAlign: 'center',
                paddingHorizontal: spacing.xl,
              },
            ]}
          >
            Разрешите доступ к вашему местоположению для поиска точек рядом
          </Text>
          <Button
            title="Разрешить доступ"
            onPress={requestPermission}
            style={{ marginTop: spacing.xl }}
          />
        </View>
      </Screen>
    );
  }

  if (isLoading || !userLocation) {
    return (
      <Screen edges={['top']}>
        <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Загрузка карты...
          </Text>
        </View>
      </Screen>
    );
  }

  const selectedPoint = pointsOfInterest.find((poi) => poi.id === selectedPOI);

  return (
    <Screen edges={['top']}>
      <View style={styles.mapContainer}>
        {Platform.OS === 'web' ? (
          <View
            style={[
              styles.webMapPlaceholder,
              { backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' },
            ]}
          >
            <MaterialIcons name="map" size={64} color={colors.textTertiary} />
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>
              Карта доступна только в мобильной версии
            </Text>
            <Text
              style={[
                typography.caption,
                { color: colors.textTertiary, marginTop: spacing.sm, textAlign: 'center' },
              ]}
            >
              Текущая локация: {userLocation.latitude.toFixed(4)},{' '}
              {userLocation.longitude.toFixed(4)}
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>
              Точек рядом: {pointsOfInterest.length}
            </Text>
          </View>
        ) : (
          <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            showsUserLocation
            showsMyLocationButton
          >
            <Circle
              center={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }}
              radius={notificationRadius}
              strokeColor={colors.primary}
              fillColor={`${colors.primary}20`}
              strokeWidth={2}
            />

            {pointsOfInterest.map((poi) => (
              <Marker
                key={poi.id}
                coordinate={{
                  latitude: poi.latitude,
                  longitude: poi.longitude,
                }}
                title={poi.name}
                description={poi.address}
                pinColor={poi.category?.color || colors.mapPOI}
                onPress={() => setSelectedPOI(poi.id)}
              />
            ))}
          </MapView>
        )}

        {selectedPoint && (
          <View
            style={[
              styles.poiCard,
              {
                backgroundColor: colors.card,
                borderTopLeftRadius: borderRadius.xl,
                borderTopRightRadius: borderRadius.xl,
                padding: spacing.lg,
                borderTopWidth: 3,
                borderTopColor: selectedPoint.category?.color || colors.primary,
              },
            ]}
          >
            <View style={styles.poiCardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.h3, { color: colors.text }]}>
                  {selectedPoint.name}
                </Text>
                <Text
                  style={[
                    typography.caption,
                    {
                      color: selectedPoint.category?.color || colors.primary,
                      marginTop: spacing.xs,
                    },
                  ]}
                >
                  {selectedPoint.category?.name}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedPOI(null)}>
                <MaterialIcons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ marginTop: spacing.md }}>
              <View style={styles.poiRow}>
                <MaterialIcons name="location-on" size={20} color={colors.textSecondary} />
                <Text
                  style={[
                    typography.body,
                    { color: colors.textSecondary, marginLeft: spacing.sm, flex: 1 },
                  ]}
                >
                  {selectedPoint.address}
                </Text>
              </View>

              {selectedPoint.phone && (
                <View style={[styles.poiRow, { marginTop: spacing.sm }]}>
                  <MaterialIcons name="phone" size={20} color={colors.textSecondary} />
                  <Text
                    style={[
                      typography.body,
                      { color: colors.textSecondary, marginLeft: spacing.sm },
                    ]}
                  >
                    {selectedPoint.phone}
                  </Text>
                </View>
              )}

              {selectedPoint.description && (
                <Text
                  style={[
                    typography.body,
                    { color: colors.text, marginTop: spacing.md },
                  ]}
                >
                  {selectedPoint.description}
                </Text>
              )}
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  webMapPlaceholder: {
    flex: 1,
    padding: 20,
  },
  poiCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '40%',
  },
  poiCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  poiRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
