import { Stack } from 'expo-router';
import { AuthProvider, AlertProvider } from '@/template';
import { LocationProvider } from '@/contexts/LocationContext';
import { InterestsProvider } from '@/contexts/InterestsContext';

export default function RootLayout() {
  return (
    <AlertProvider>
      <AuthProvider>
        <LocationProvider>
          <InterestsProvider>
            <Stack>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
          </InterestsProvider>
        </LocationProvider>
      </AuthProvider>
    </AlertProvider>
  );
}
