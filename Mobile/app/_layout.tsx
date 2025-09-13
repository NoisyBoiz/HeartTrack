import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import {AppProvider} from '@/container/AppProvider';
import { COLOR } from '@/CONST';

import { useColorScheme } from '@/hooks/useColorScheme';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AppProvider>
      <Stack initialRouteName="(auth)">
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(MainTabs)" options={{ headerShown: false }} />
        {/* <Stack.Screen name="+not-found" /> */}
        <Stack.Screen name="editProfile" options={{
          title: 'Edit Profile',
          headerBackTitle: 'Back',
          headerTintColor: COLOR.PRIMARY,
          headerTitleStyle: {
            color: COLOR.PRIMARY
          }
        }} />
      </Stack>
      <StatusBar style="auto" />
    </AppProvider>
  );
}
