import React, { createContext, ReactNode, useState, useEffect, useContext } from 'react';
import { UserLocation, PointOfInterest } from '@/types';
import {
  requestLocationPermission,
  getCurrentLocation,
  startLocationTracking,
  calculateDistance,
} from '@/services/locationService';
import { fetchPointsOfInterest, saveNotification } from '@/services/poiService';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { useAuth } from '@/template';
import { InterestsContext } from './InterestsContext';

interface LocationContextType {
  userLocation: UserLocation | null;
  pointsOfInterest: PointOfInterest[];
  hasLocationPermission: boolean;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
  refreshLocation: () => Promise<void>;
  notificationRadius: number;
  updateNotificationRadius: (radius: number) => void;
}

export const LocationContext = createContext<LocationContextType | undefined>(
  undefined
);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function LocationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const interestsContext = useContext(InterestsContext);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [pointsOfInterest, setPointsOfInterest] = useState<PointOfInterest[]>([]);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notificationRadius, setNotificationRadius] = useState(100);
  const [notifiedPOIs, setNotifiedPOIs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      initializeLocation();
      loadPointsOfInterest();
      requestNotificationPermission();
    }
  }, [user]);

  useEffect(() => {
    if (!user || !userLocation || !hasLocationPermission) return;

    checkNearbyPOIs();
  }, [userLocation, pointsOfInterest, notificationRadius, user, interestsContext?.selectedInterests]);

  const requestNotificationPermission = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Notification permission not granted');
      }
    }
  };

  const initializeLocation = async () => {
    setIsLoading(true);
    const hasPermission = await requestLocationPermission();
    setHasLocationPermission(hasPermission);

    if (hasPermission) {
      const location = await getCurrentLocation();
      if (location) {
        setUserLocation(location);
      }

      startLocationTracking((location) => {
        setUserLocation(location);
      });
    }

    setIsLoading(false);
  };

  const loadPointsOfInterest = async () => {
    const { data, error } = await fetchPointsOfInterest();
    if (data) {
      setPointsOfInterest(data);
    } else if (error) {
      console.error('Error loading POIs:', error);
    }
  };

  const checkNearbyPOIs = async () => {
    if (!userLocation || !user) return;

    const selectedInterests = interestsContext?.selectedInterests || [];

    console.log('[LocationContext] Checking nearby POIs:', {
      userLocation,
      totalPOIs: pointsOfInterest.length,
      selectedInterests,
      radius: notificationRadius,
    });

    if (selectedInterests.length === 0) {
      console.log('[LocationContext] No interests selected, skipping checks');
      return;
    }

    for (const poi of pointsOfInterest) {
      const isInterested = selectedInterests.includes(poi.category_id);
      
      if (!isInterested) {
        continue;
      }

      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        poi.latitude,
        poi.longitude
      );

      console.log(`[LocationContext] POI "${poi.name}":`, {
        distance: Math.round(distance),
        isInterested,
        category: poi.category?.name,
        alreadyNotified: notifiedPOIs.has(poi.id),
      });

      if (distance <= notificationRadius && !notifiedPOIs.has(poi.id)) {
        console.log(`[LocationContext] Sending notification for: ${poi.name}`);
        await sendNotification(poi, distance);
        setNotifiedPOIs((prev) => new Set(prev).add(poi.id));

        await saveNotification(user.id, poi.id, Math.round(distance));
      } else if (distance > notificationRadius * 2) {
        setNotifiedPOIs((prev) => {
          const updated = new Set(prev);
          updated.delete(poi.id);
          return updated;
        });
      }
    }
  };

  const sendNotification = async (poi: PointOfInterest, distance: number) => {
    if (Platform.OS === 'web') {
      console.log(
        `Nearby: ${poi.name} at ${Math.round(distance)}m - ${poi.address}`
      );
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Рядом с вами!',
        body: `${poi.name} - ${poi.category?.name}. Расстояние: ${Math.round(distance)}м`,
        data: { poiId: poi.id },
      },
      trigger: null,
    });
  };

  const requestPermission = async () => {
    await initializeLocation();
  };

  const refreshLocation = async () => {
    if (hasLocationPermission) {
      const location = await getCurrentLocation();
      if (location) {
        setUserLocation(location);
      }
    }
    await loadPointsOfInterest();
  };

  const updateNotificationRadius = (radius: number) => {
    setNotificationRadius(radius);
  };

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        pointsOfInterest,
        hasLocationPermission,
        isLoading,
        requestPermission,
        refreshLocation,
        notificationRadius,
        updateNotificationRadius,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}
