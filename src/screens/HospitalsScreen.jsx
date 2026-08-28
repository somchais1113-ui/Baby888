import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { HOSPITAL_SLOTS } from '../lib/careData';
import { TopLine, Card, CardText, SectionHeading, FeatureRow, Input, FieldLabel, Button } from '../components/ui';
import { colors } from '../theme';

export default function HospitalsScreen({ coupleId, hospitalLinks, refresh, onBack }) {
  const [editingSlot, setEditingSlot] = useState(null);
  const [form, setForm] = useState({ name: '', hospital_type: '', notes: '' });
  const [busy, setBusy] = useState(false);

  function startEdit(slot) {
    const existing = hospitalLinks.find(h => h.slot === slot);
    setForm({ name: existing?.name || '', hospital_type: existing?.hospital_type || '', notes: existing?.notes || '' });
    setEditingSlot(slot);
  }

  async function save() {
    setBusy(true);
    await supabase.from('hospital_links').upsert({
      couple_id: coupleId, slot: editingSlot, name: form.name, hospital_type: form.hospital_type,
      notes: form.notes, updated_at: new Date().toISOString(),
    }, { onConflict: 'couple_id,slot' });
    setBusy(false); setEditingSlot(null);
    refresh();
  }

  if (editingSlot) {
    const slotInfo = HOSPITAL_SLOTS.find(s => s.key === editingSlot);
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <TopLine title={slotInfo.label} onBack={() => setEditingSlot(null)} />
        <FieldLabel>ชื่อโรงพยาบาล</FieldLabel>
        <Input value={form.name} onChangeText={v => setForm({ ...form, name: v })} placeholder="เช่น โรงพยาบาล..." />
        <FieldLabel>ประเภท</FieldLabel>
        <Input value={form.hospital_type} onChangeText={v => setForm({ ...form, hospital_type: v })} placeholder="เช่น รัฐบาล / เอกชน" />
        <FieldLabel>โน้ตเพิ่มเติม</FieldLabel>
        <Input value={form.notes} onChangeText={v => setForm({ ...form, notes: v })} placeholder="เช่น เบอร์ติดต่อ แผนก ฯลฯ" multiline />
        <Button title="บันทึก" onPress={save} busy={busy} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <TopLine title="โรงพยาบาลของฉัน" onBack={onBack} />
      {HOSPITAL_SLOTS.map(slot => {
        const h = hospitalLinks.find(x => x.slot === slot.key);
        return (
          <View key={slot.key}>
            <SectionHeading>{slot.label}</SectionHeading>
            {h?.name ? (
              <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
                <FeatureRow iconName="hospital" title={h.name} subtitle={h.hospital_type || 'ยังไม่ระบุประเภท'} onPress={() => startEdit(slot.key)} />
              </Card>
            ) : (
              <Card compact>
                <CardText>ยังไม่ได้เลือกโรงพยาบาล ไม่เป็นไร เพิ่มทีหลังก็ได้</CardText>
                <Button title="เพิ่มโรงพยาบาล" variant="soft" block={false} onPress={() => startEdit(slot.key)} style={{ marginTop: 8, alignSelf: 'flex-start', paddingHorizontal: 16 }} />
              </Card>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}
