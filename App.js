import { useCallback } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { useCoupleSession } from './src/useCoupleSession';
import RootNavigator from './src/navigation/RootNavigator';
import { colors } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsLoaded] = useFonts({
    'GoogleSans-Regular': require('./assets/fonts/GoogleSans-Regular.ttf'),
    'GoogleSans-Medium': require('./assets/fonts/GoogleSans-Medium.ttf'),
  });

  const { session, profile, loading, refreshProfile } = useCoupleSession();

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded && !loading) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, loading]);

  if (!fontsLoaded || loading) {
    return null; // splash screen ยังค้างอยู่จนกว่าจะโหลดเสร็จ
  }

  return (
    <SafeAreaProvider onLayout={onLayoutRootView}>
      <View style={{ flex: 1, backgroundColor: colors.page }}>
        <StatusBar style="dark" />
        <NavigationContainer>
          <RootNavigator session={session} profile={profile} refreshProfile={refreshProfile} />
        </NavigationContainer>
      </View>
    </SafeAreaProvider>
  );
}
