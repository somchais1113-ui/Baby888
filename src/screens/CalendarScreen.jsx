import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../supabaseClient';
import { MOOD, MoodFace } from '../lib/mood';
import { THAI_MONTHS, THAI_WD, dateKey, formatThaiDate, gaFromLmp } from '../lib/gestationalAge';
import ScreenHeader from '../components/ScreenHeader';
import { Card, CardLabel, CardText, Input, Button } from '../components/ui';
import Icon from '../components/Icon';
import { colors } from '../theme';

export default function CalendarScreen({ session, data }) {
  const navigation = useNavigation();
  const { width: windowWidth } = useWindowDimensions();
  const CELL = (windowWidth - 40) / 7; // คำนวณใหม่ทุกครั้งที่ขนาดจอเปลี่ยน (เช่น พับ/กางจอมือถือแบบพับได้)
  const { pregnancy, partner, moodLogs, appointments, refresh } = data;
  const today = new Date();
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selected, setSelected] = useState(dateKey(today));
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const first = new Date(cursor.y, cursor.m, 1);
  const startWd = first.getDay();
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();

  function moodsFor(dk) { return moodLogs.filter(m => m.log_date === dk); }
  function apptsFor(dk) { return appointments.filter(a => a.appt_date === dk); }

  const selMoods = moodsFor(selected);
  const selAppts = apptsFor(selected);
  const myMoodOnSel = selMoods.find(m => m.user_id === session.user.id);
  const g = pregnancy ? gaFromLmp(new Date(pregnancy.lmp_date), new Date(selected)) : null;

  async function saveNote() {
    if (!myMoodOnSel) return;
    setSavingNote(true);
    await supabase.from('mood_logs').update({ note }).eq('id', myMoodOnSel.id);
    setSavingNote(false);
    refresh();
  }

  function shift(dir) {
    let m = cursor.m + dir, y = cursor.y;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setCursor({ y, m });
  }

  const cells = [];
  for (let i = 0; i < startWd; i++) cells.push(<View key={'b' + i} style={{ width: CELL, height: CELL }} />);
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(cursor.y, cursor.m, day);
    const dk = dateKey(d);
    const isToday = dk === dateKey(today);
    const isSel = dk === selected;
    const ms = moodsFor(dk);
    const hasAppt = apptsFor(dk).length > 0;
    cells.push(
      <Pressable key={dk} onPress={() => { setSelected(dk); setNote(''); }} style={[styles.cell, { width: CELL, height: CELL }, isSel && styles.cellSelected]}>
        <Text style={[styles.dayNum, isToday && styles.dayNumToday]}>{day}</Text>
        <View style={styles.barsRow}>
          <View style={[styles.bar, { backgroundColor: ms[0] ? MOOD[ms[0].level].bar : 'transparent' }]} />
          <View style={[styles.bar, { backgroundColor: ms[1] ? MOOD[ms[1].level].bar : 'transparent' }]} />
        </View>
        {hasAppt && <View style={styles.apptDot} />}
      </Pressable>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <ScreenHeader title="ปฏิทิน" session={session} onAvatarPress={() => navigation.navigate('Profile')} />

      <View style={styles.monthRow}>
        <Pressable onPress={() => shift(-1)} style={styles.navBtn}><Icon name="chevronLeft" size={18} color={colors.ink} /></Pressable>
        <Text style={styles.monthLabel}>{THAI_MONTHS[cursor.m]} {cursor.y + 543}</Text>
        <Pressable onPress={() => shift(1)} style={styles.navBtn}><Icon name="chevronRight" size={18} color={colors.ink} /></Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {THAI_WD.map(w => (
          <View key={w} style={{ width: CELL, alignItems: 'center' }}>
            <Text style={{ fontSize: 11, color: colors.inkFaint, fontWeight: '650' }}>{w}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{cells}</View>

      <Card style={{ marginTop: 18 }}>
        <CardLabel>{formatThaiDate(selected)}{g ? ` • อายุครรภ์ ${g.weeks} สัปดาห์ ${g.rem} วัน` : ''}</CardLabel>
        {selMoods.length === 0 && <CardText>ยังไม่มีใครบันทึกวันนี้</CardText>}
        {selMoods.map(m => (
          <View key={m.id} style={styles.partnerRow}>
            <Text style={styles.partnerName}>{m.user_id === session.user.id ? 'คุณ' : (partner?.display_name || partner?.email || 'คู่ของคุณ')}</Text>
            <MoodFace level={m.level} size={30} />
            <Text style={{ fontSize: 14, color: colors.inkSoft, flex: 1 }}>{MOOD[m.level].label}{m.note ? ' — ' + m.note : ''}</Text>
          </View>
        ))}
        {!!myMoodOnSel && (
          <View style={{ marginTop: 10 }}>
            <Input placeholder="เพิ่ม/แก้ไขบันทึกของคุณสำหรับวันนี้" defaultValue={myMoodOnSel.note || ''} onChangeText={setNote} multiline />
            <Button title="บันทึกโน้ต" variant="outline" block={false} busy={savingNote} onPress={saveNote} />
          </View>
        )}
        {selAppts.length > 0 && (
          <View style={{ marginTop: 14 }}>
            <CardLabel>นัดหมาย</CardLabel>
            {selAppts.map(a => <CardText key={a.id}>{a.visit_type} • {a.hospital} • {a.appt_time}</CardText>)}
          </View>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 14 },
  navBtn: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  monthLabel: { fontSize: 15.5, fontWeight: '750', color: colors.ink },
  cell: { alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  cellSelected: { backgroundColor: colors.peachSoft },
  dayNum: { fontSize: 13.5, color: colors.ink, fontWeight: '600' },
  dayNumToday: { color: colors.sageDeep, fontWeight: '800' },
  barsRow: { flexDirection: 'row', gap: 2, marginTop: 3 },
  bar: { width: 8, height: 3.5, borderRadius: 2 },
  apptDot: { position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.peach },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  partnerName: { fontSize: 12.5, fontWeight: '700', color: colors.inkSoft, width: 44 },
});
