import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from './Icon';
import { colors, radius } from '../theme';

export default function ScreenHeader({ title, subtitle, session, onAvatarPress }) {
  const source = session?.user?.email || session?.user?.user_metadata?.display_name || '?';
  const initial = source.trim().charAt(0).toUpperCase();
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <View style={styles.kicker}>
          <Icon name="sparkle" size={13} strokeWidth={1.7} color={colors.sageDeep} />
          <Text style={styles.kickerText}>NINE ดูแลไปด้วยกัน</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <Pressable onPress={onAvatarPress} style={styles.avatar}>
        <Text style={styles.avatarText}>{initial}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  kickerText: { fontSize: 11.5, fontWeight: '700', color: colors.sageDeep, textTransform: 'uppercase', letterSpacing: 0.3 },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: 14, color: colors.inkSoft, marginTop: 4, lineHeight: 20 },
  avatar: {
    width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.sageSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: colors.sageDeep, fontWeight: '800', fontSize: 16 },
});
