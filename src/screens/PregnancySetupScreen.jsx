import { useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { lmpFromEdd, addDays } from '../lib/gestationalAge';
import { Card, Chip, Input, FieldLabel, Button, DateField } from '../components/ui';
import { colors } from '../theme';

export default function PregnancySetupScreen({ coupleId, onDone }) {
  const [method, setMethod] = useState('edd');
  const [dateValue, setDateValue] = useState(null);
  const [weekValue, setWeekValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function save() {
    setBusy(true); setErr('');
    try {
      let lmp, edd;
      if (method === 'edd') { edd = dateValue; lmp = lmpFromEdd(edd); }
      else if (method === 'lmp') { lmp = dateValue; edd = addDays(lmp, 280); }
      else { const weeks = parseInt(weekValue, 10) || 0; lmp = addDays(new Date(), -weeks * 7); edd = addDays(lmp, 280); }
      const { error } = await supabase.from('pregnancy_profile').upsert({
        couple_id: coupleId, lmp_date: lmp.toISOString().slice(0, 10), edd_date: edd.toISOString().slice(0, 10), dating_method: method,
      }, { onConflict: 'couple_id' });
      if (error) throw error;
      onDone();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  const canSave = method === 'week' ? !!weekValue : !!dateValue;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Image source={require('../../assets/images/frame-pregnancy-setup.png')} style={styles.frame} resizeMode="cover" />
      <View style={styles.overlay}>
        <Text style={styles.heading}>เริ่มจากวันสำคัญของคุณ</Text>
        <Text style={styles.copy}>เลือกข้อมูลที่คุณรู้ตอนนี้ก็พอ ระบบจะช่วยคำนวณช่วงการตั้งครรภ์ให้ และแก้ไขภายหลังได้เสมอ</Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 }}>
          <Chip label="รู้กำหนดคลอด" active={method === 'edd'} onPress={() => { setMethod('edd'); setDateValue(null); }} />
          <Chip label="รู้วันแรกของ LMP" active={method === 'lmp'} onPress={() => { setMethod('lmp'); setDateValue(null); }} />
          <Chip label="รู้อายุครรภ์ตอนนี้" active={method === 'week'} onPress={() => setMethod('week')} />
        </View>

        <Card>
          {method === 'week' ? (
            <>
              <FieldLabel>อายุครรภ์ปัจจุบัน (สัปดาห์)</FieldLabel>
              <Input keyboardType="number-pad" value={weekValue} onChangeText={setWeekValue} placeholder="เช่น 24" />
            </>
          ) : (
            <DateField
              label={method === 'edd' ? 'วันกำหนดคลอด' : 'วันแรกของประจำเดือนครั้งสุดท้าย'}
              value={dateValue}
              onChange={setDateValue}
            />
          )}
          {!!err && <Text style={styles.error}>{err}</Text>}
          <Button title="บันทึกและเริ่มใช้งาน" icon="arrowRight" onPress={save} disabled={!canSave} busy={busy} />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 1.625 },
  overlay: { paddingHorizontal: 22, paddingTop: 20 },
  heading: { fontSize: 19, fontWeight: '800', color: colors.ink, marginBottom: 8, lineHeight: 26 },
  copy: { fontSize: 14, color: colors.inkSoft, lineHeight: 21, marginBottom: 18 },
  error: { color: colors.error, fontSize: 13, marginBottom: 8 },
});
