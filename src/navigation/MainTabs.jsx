import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import Icon from '../components/Icon';
import { colors } from '../theme';
import { countUnseenCareChanges } from '../lib/careChanges';

import TodayScreen from '../screens/TodayScreen';
import CalendarScreen from '../screens/CalendarScreen';
import CareScreen from '../screens/CareScreen';
import BenefitsScreen from '../screens/BenefitsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const NAV_ICONS = { Today: 'heart', Calendar: 'calendar', Care: 'hospital', Benefits: 'shield', Profile: 'user' };
const LABELS = { Today: 'วันนี้', Calendar: 'ปฏิทิน', Care: 'การดูแล', Benefits: 'สิทธิ', Profile: 'โปรไฟล์' };

function TabIcon({ route, focused, session, data }) {
  const featured = route.name === 'Today';
  const careBadge = route.name === 'Care' ? countUnseenCareChanges(data, session.user.id, data.me?.last_seen_care_at) : 0;
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <View style={{
        width: featured ? 44 : 34, height: featured ? 40 : 30, borderRadius: featured ? 15 : 12,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: focused ? colors.sageInk : 'transparent',
      }}>
        <Icon name={NAV_ICONS[route.name]} size={featured ? 22 : 19} color={focused ? '#fff' : colors.inkFaint} />
        {careBadge > 0 && (
          <View style={{ position: 'absolute', top: -1, right: -2, width: 8, height: 8, borderRadius: 100, backgroundColor: colors.peach, borderWidth: 1.5, borderColor: '#fff' }} />
        )}
      </View>
      <Text style={{ fontSize: 10.5, fontWeight: '650', color: focused ? colors.sageInk : colors.inkFaint }}>
        {LABELS[route.name]}
      </Text>
    </View>
  );
}

export default function MainTabs({ session, data }) {
  return (
    <Tab.Navigator
      initialRouteName="Today"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: { height: 84, paddingTop: 10, backgroundColor: '#fff', borderTopColor: colors.line },
        tabBarIcon: ({ focused }) => <TabIcon route={route} focused={focused} session={session} data={data} />,
      })}
    >
      <Tab.Screen name="Calendar">{() => <CalendarScreen session={session} data={data} />}</Tab.Screen>
      <Tab.Screen name="Care">{() => <CareScreen session={session} data={data} />}</Tab.Screen>
      <Tab.Screen name="Today">{() => <TodayScreen session={session} data={data} />}</Tab.Screen>
      <Tab.Screen name="Benefits">{() => <BenefitsScreen session={session} data={data} />}</Tab.Screen>
      <Tab.Screen name="Profile">{() => <ProfileScreen session={session} data={data} />}</Tab.Screen>
    </Tab.Navigator>
  );
}
