import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useCoupleData } from '../useCoupleData';
import AuthScreen from '../screens/AuthScreen';
import PairingScreen from '../screens/PairingScreen';
import PregnancySetupScreen from '../screens/PregnancySetupScreen';
import CameraScreen from '../screens/CameraScreen';
import MainTabs from './MainTabs';
import { View } from 'react-native';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

function SignedInStack({ session, data }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs">
        {() => <MainTabs session={session} data={data} />}
      </Stack.Screen>
      <Stack.Screen
        name="Camera"
        component={CameraScreen}
        options={{ animation: 'slide_from_bottom', gestureEnabled: true }}
      />
    </Stack.Navigator>
  );
}

function MainApp({ session, profile }) {
  const data = useCoupleData(profile.couple_id, session.user.id);

  if (data.loading) {
    return <View style={{ flex: 1, backgroundColor: colors.page }} />;
  }
  if (!data.pregnancy) {
    return <PregnancySetupScreen coupleId={profile.couple_id} onDone={data.refresh} />;
  }
  return <SignedInStack session={session} data={data} />;
}

export default function RootNavigator({ session, profile, refreshProfile }) {
  if (!session) return <AuthScreen />;
  if (!profile?.couple_id) return <PairingScreen session={session} onPaired={refreshProfile} />;
  return <MainApp session={session} profile={profile} />;
}
