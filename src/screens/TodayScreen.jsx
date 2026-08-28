import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../supabaseClient';
import { MOOD, MoodFace } from '../lib/mood';
import { gaFromLmp, trimesterOf, formatThaiDate, dateKey, daysBetween } from '../lib/gestationalAge';
import ScreenHeader from '../components/ScreenHeader';
import { Card, CardLabel, CardText, Badge } from '../components/ui';
import Icon from '../components/Icon';
import { colors } from '../theme';

function useCountUp(target, duration = 650) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function TodayScreen({ session, data }) {
  const navigation = useNavigation();
  const { pregnancy, partner, moodLogs, appointments, shoppingItems, refresh } = data;
  const [saving, setSaving] = useState(false);
  const today = new Date();
  const todayKey = dateKey(today);

  const g = pregnancy ? gaFromLmp(new Date(pregnancy.lmp_date), today) : null;
  const weeksShown = useCountUp(g ? g.weeks : 0);
  const remShown = useCountUp(g ? g.rem : 0);
  const myTodayMood = moodLogs.find(m => m.user_id === session.user.id && m.log_date === todayKey);
  const partnerTodayMood = partner ? moodLogs.find(m => m.user_id === partner.id && m.log_date === todayKey) : null;

  const nextAppt = appointments.filter(a => new Date(a.appt_date) >= new Date(new Date().toDateString()))[0];
  const daysToAppt = nextAppt ? daysBetween(today, new Date(nextAppt.appt_date)) : null;
  const dueShoppingItems = g ? shoppingItems.filter(i => i.status !== 'bought' && i.recommended_week && g.weeks >= i.recommended_week) : [];

  async function quickMood(level) {
    setSaving(true);
    await supabase.from('mood_logs').upsert({
      couple_id: pregnancy.couple_id,
      user_id: session.user.id,
      log_date: todayKey,
      level,
      tags: myTodayMood?.tags || [],
      note: myTodayMood?.note || '',
    }, { onConflict: 'user_id,log_date' });
    setSaving(false);
    refresh();
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <ScreenHeader title="วันนี้" subtitle={formatThaiDate(today)} session={session} onAvatarPress={() => navigation.navigate('Profile')} />

      <Pressable onPress={() => navigation.navigate('Camera')} style={({ pressed }) => [styles.cameraEntry, pressed && { transform: [{ scale: 0.99 }] }]}>
        <View style={styles.cameraEntryIcon}>
          <Icon name="camera" size={23} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <Text style={styles.cameraEntryTitle}>ดูลูก</Text>
            <View style={styles.cameraEntryBadge}><Text style={styles.cameraEntryBadgeText}>CAMERA</Text></View>
          </View>
          <Text style={styles.cameraEntrySub}>เปิดภาพ Live จาก Mi Camera · หน้าจอไม่ดับระหว่างดู</Text>
        </View>
        <Icon name="chevronRight" size={19} color={colors.sageDeep} />
      </Pressable>

      {g && (
        <Card style={{ backgroundColor: colors.sageInk }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={styles.gaNumber}>{weeksShown}</Text>
            <Text style={styles.gaUnit}>สัปดาห์</Text>
            <Text style={styles.gaNumber}> {remShown}</Text>
            <Text style={styles.gaUnit}>วัน</Text>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 100, marginTop: 8 }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>ไตรมาสที่ {trimesterOf(g.weeks)}</Text>
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.9)', marginTop: 14, fontSize: 14 }}>กำหนดคลอดโดยประมาณ {formatThaiDate(pregnancy.edd_date)}</Text>
        </Card>
      )}

      <Card>
        <CardLabel>วันนี้เป็นยังไงบ้าง? (คุณ)</CardLabel>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          {[1, 2, 3, 4, 5].map(l => (
            <Pressable key={l} onPress={() => quickMood(l)} disabled={saving} style={{ alignItems: 'center', gap: 4, opacity: saving ? 0.6 : 1 }}>
              <View style={myTodayMood?.level === l ? styles.moodSelected : undefined}>
                <MoodFace level={l} size={42} />
              </View>
              <Text style={{ fontSize: 10.5, color: colors.inkSoft, fontWeight: '600' }}>{MOOD[l].label}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {partner && (
        <Card compact>
          <CardLabel>วันนี้ของ {partner.display_name || partner.email}</CardLabel>
          {partnerTodayMood ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <MoodFace level={partnerTodayMood.level} size={36} />
              <Text style={{ fontWeight: '700', color: colors.ink }}>{MOOD[partnerTodayMood.level].label}</Text>
            </View>
          ) : (
            <CardText>ยังไม่ได้บันทึกวันนี้</CardText>
          )}
        </Card>
      )}

      <Text style={styles.sectionLabel}>ครั้งต่อไป</Text>
      <Pressable onPress={() => navigation.navigate('Care')}>
        <Card compact>
          {nextAppt ? (
            <>
              <Text style={{ fontSize: 16, fontWeight: '750', color: colors.ink }}>{nextAppt.visit_type}</Text>
              <CardText style={{ marginTop: 4 }}>{nextAppt.hospital} • {formatThaiDate(nextAppt.appt_date)} เวลา {nextAppt.appt_time}</CardText>
              <View style={{ marginTop: 8 }}><Badge tone="coral">อีก {daysToAppt} วัน</Badge></View>
            </>
          ) : (
            <CardText>ยังไม่มีนัดครั้งถัดไป — แตะเพื่อเพิ่ม</CardText>
          )}
        </Card>
      </Pressable>

      {dueShoppingItems.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>ถึงเวลาเตรียมแล้ว</Text>
          <Pressable onPress={() => navigation.navigate('Care')}>
            <Card compact accent="sage">
              <CardText>
                {dueShoppingItems.slice(0, 2).map(i => i.name).join(', ')}
                {dueShoppingItems.length > 2 ? ` และอีก ${dueShoppingItems.length - 2} รายการ` : ''}
              </CardText>
              <Text style={{ color: colors.sageDeep, fontWeight: '650', marginTop: 8, fontSize: 13.5 }}>ดูของที่ต้องเตรียมทั้งหมด</Text>
            </Card>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  gaNumber: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  gaUnit: { fontSize: 15, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  cameraEntry: { backgroundColor: '#E9F1E8', borderRadius: 20, padding: 14, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#DCE8DA' },
  cameraEntryIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.sageDeep, alignItems: 'center', justifyContent: 'center' },
  cameraEntryTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  cameraEntrySub: { marginTop: 4, color: colors.inkSoft, fontSize: 12.5, lineHeight: 17 },
  cameraEntryBadge: { backgroundColor: '#D5E4D4', borderRadius: 100, paddingHorizontal: 7, paddingVertical: 3 },
  cameraEntryBadgeText: { color: colors.sageDeep, fontSize: 9.5, fontWeight: '900', letterSpacing: 0.4 },
  moodSelected: { borderRadius: 14, borderWidth: 2, borderColor: colors.sageDeep },
  sectionLabel: { fontSize: 12.5, fontWeight: '800', color: '#7D756F', textTransform: 'uppercase', letterSpacing: 0.3, marginTop: 6, marginBottom: 8 },
});
