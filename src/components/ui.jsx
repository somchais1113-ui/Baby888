import { View, Text, Pressable, TextInput as RNTextInput, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, radius } from '../theme';
import Icon from './Icon';

export function Card({ children, style, compact, accent }) {
  return (
    <View style={[
      styles.card,
      compact && styles.cardCompact,
      accent === 'sage' && { backgroundColor: colors.sageSoft },
      accent === 'coral' && { backgroundColor: colors.peachSoft },
      style,
    ]}>
      {children}
    </View>
  );
}

export function CardLabel({ children }) {
  return <Text style={styles.cardLabel}>{children}</Text>;
}
export function CardTitle({ children, style }) {
  return <Text style={[styles.cardTitle, style]}>{children}</Text>;
}
export function CardText({ children, style }) {
  return <Text style={[styles.cardText, style]}>{children}</Text>;
}

export function SectionHeading({ children }) {
  return <Text style={styles.sectionHeading}>{children}</Text>;
}

export function ScreenTitle({ children, style }) {
  return <Text style={[styles.screenTitle, style]}>{children}</Text>;
}
export function ScreenSub({ children, style }) {
  return <Text style={[styles.screenSub, style]}>{children}</Text>;
}

export function FieldLabel({ children }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

export function Input({ style, ...props }) {
  return (
    <RNTextInput
      style={[styles.input, style]}
      placeholderTextColor={colors.inkFaint}
      {...props}
    />
  );
}

export function Button({ title, onPress, variant = 'primary', disabled, busy, icon, style, block = true }) {
  const variantStyle = variant === 'outline' ? styles.btnOutline : variant === 'soft' ? styles.btnSoft : styles.btnPrimary;
  const textColor = variant === 'primary' ? '#fff' : variant === 'soft' ? colors.sageDeep : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.btnBase,
        variantStyle,
        block && { width: '100%' },
        (disabled || busy) && { opacity: 0.6 },
        pressed && { transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Text style={{ color: textColor, fontWeight: '700', fontSize: 15.5 }}>{title}</Text>
          {icon && <Icon name={icon} size={18} color={textColor} />}
        </View>
      )}
    </Pressable>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={{ color: active ? '#fff' : colors.inkSoft, fontWeight: '650', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function FeatureRow({ iconName, iconTint = 'sage', title, subtitle, onPress, right }) {
  const tintBg = iconTint === 'peach' ? colors.peachSoft : iconTint === 'butter' ? colors.butterSoft : colors.sageSoft;
  const tintColor = iconTint === 'peach' ? colors.peachInk : iconTint === 'butter' ? '#A57925' : colors.sageDeep;
  return (
    <Pressable onPress={onPress} style={styles.featureRow}>
      <View style={[styles.featureIcon, { backgroundColor: tintBg }]}>
        <Icon name={iconName} size={20} color={tintColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {right !== undefined ? right : (onPress && <Icon name="chevronRight" size={18} color="#7E7469" />)}
    </Pressable>
  );
}

export function EmptyState({ children }) {
  return (
    <View style={styles.emptyState}>
      <Text style={{ fontSize: 15, color: colors.inkSoft, textAlign: 'center', lineHeight: 22 }}>{children}</Text>
    </View>
  );
}

export function Badge({ children, tone = 'demo' }) {
  const bg = tone === 'demo' ? '#FFF1C5' : tone === 'coral' ? colors.peachSoft : colors.sageSoft;
  const fg = tone === 'demo' ? '#76612C' : tone === 'coral' ? colors.peachInk : colors.sageDeep;
  return (
    <View style={{ backgroundColor: bg, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{children}</Text>
    </View>
  );
}

export function CheckBox({ checked, state, onPress }) {
  // state: 'not_started' | 'planned' | 'bought' (สำหรับรายการช้อปปิ้ง) หรือ checked แบบ boolean ทั่วไป
  const isBought = state === 'bought' || checked;
  const isPlanned = state === 'planned';
  return (
    <Pressable onPress={onPress} style={[
      styles.checkbox,
      isBought && { backgroundColor: colors.sage, borderColor: colors.sage },
      isPlanned && { backgroundColor: '#FAEEE0', borderColor: colors.peach },
    ]}>
      {isBought && <Icon name="check" size={12} color="#fff" />}
      {isPlanned && <Text style={{ color: '#8F6423', fontWeight: '900', fontSize: 16 }}>•</Text>}
    </Pressable>
  );
}

export function DateField({ label, value, onChange, mode = 'date' }) {
  const [show, setShow] = useState(false);
  const display = value
    ? (mode === 'date' ? value.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }) : value.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }))
    : 'แตะเพื่อเลือก';
  return (
    <View style={{ marginBottom: 14 }}>
      {!!label && <FieldLabel>{label}</FieldLabel>}
      <Pressable onPress={() => setShow(true)} style={styles.dateField}>
        <Text style={{ color: value ? colors.ink : colors.inkFaint, fontSize: 15 }}>{display}</Text>
        <Icon name="calendar" size={18} color={colors.inkFaint} />
      </Pressable>
      {show && (
        <DateTimePicker
          value={value || new Date()}
          mode={mode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selected) => {
            setShow(Platform.OS === 'ios');
            if (event.type === 'set' && selected) onChange(selected);
          }}
        />
      )}
      {Platform.OS === 'ios' && show && (
        <Pressable onPress={() => setShow(false)} style={{ alignSelf: 'flex-end', paddingVertical: 8 }}>
          <Text style={{ color: colors.sageDeep, fontWeight: '700' }}>เสร็จสิ้น</Text>
        </Pressable>
      )}
    </View>
  );
}

export function TopLine({ title, onBack }) {
  return (
    <View style={styles.topline}>
      {onBack && (
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Icon name="chevronLeft" size={18} color={colors.ink} />
        </Pressable>
      )}
      <Text style={styles.toplineTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 18,
    marginBottom: 14,
    shadowColor: 'rgba(92,78,65,0.12)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 2,
  },
  cardCompact: { padding: 14, marginBottom: 10 },
  cardLabel: { fontSize: 12, fontWeight: '750', color: colors.inkFaint, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardTitle: { fontSize: 17, fontWeight: '750', color: colors.ink },
  cardText: { fontSize: 14.5, color: colors.inkSoft, lineHeight: 21 },
  sectionHeading: { fontSize: 12.5, fontWeight: '800', color: '#7D756F', letterSpacing: 0.3, marginTop: 22, marginBottom: 9, textTransform: 'uppercase' },
  screenTitle: { fontSize: 22, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  screenSub: { fontSize: 14, color: colors.inkSoft, lineHeight: 21, marginBottom: 16 },
  fieldLabel: { fontSize: 12.5, fontWeight: '750', color: '#655F59', marginBottom: 6 },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.ink,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  btnBase: { borderRadius: 100, paddingVertical: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  btnPrimary: { backgroundColor: colors.sageDeep },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1.4, borderColor: colors.line },
  btnSoft: { backgroundColor: colors.sageSoft },
  chip: {
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100,
    backgroundColor: '#F8F5F1', borderWidth: 1, borderColor: '#F0EBE5', marginRight: 8, marginBottom: 8,
  },
  chipActive: { backgroundColor: colors.sageDeep, borderColor: colors.sageDeep },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  featureIcon: { width: 40, height: 40, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '750', color: colors.ink },
  rowSubtitle: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2, lineHeight: 17 },
  emptyState: { paddingVertical: 34, paddingHorizontal: 16, alignItems: 'center' },
  checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.6, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  dateField: {
    backgroundColor: colors.surfaceMuted, borderRadius: radius.sm, paddingHorizontal: 16, paddingVertical: 13,
    borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  topline: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  backBtn: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  toplineTitle: { fontSize: 19, fontWeight: '800', color: colors.ink },
});
