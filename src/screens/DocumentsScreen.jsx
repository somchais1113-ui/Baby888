import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { formatThaiDateShort } from '../lib/gestationalAge';
import { TopLine, Card, SectionHeading, FeatureRow, Input, FieldLabel, Chip, Button, EmptyState } from '../components/ui';
import { colors } from '../theme';

const DOC_CATEGORIES = ['ฝากครรภ์', 'ผลตรวจ', 'ประกัน/สิทธิ', 'อื่นๆ'];

export default function DocumentsScreen({ coupleId, userId, documents, refresh, onBack }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(DOC_CATEGORIES[0]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function addDoc() {
    if (!title.trim()) return;
    setBusy(true);
    await supabase.from('documents').insert({ couple_id: coupleId, created_by: userId, title: title.trim(), category, note });
    setTitle(''); setNote(''); setBusy(false);
    refresh();
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <TopLine title="เอกสาร" onBack={onBack} />
      <Text style={styles.sub}>บันทึกรายการเอกสาร/ใบเสร็จที่ต้องเก็บ (เวอร์ชันนี้ยังไม่รองรับแนบไฟล์)</Text>
      {documents.length === 0 ? (
        <EmptyState>ยังไม่มีเอกสาร</EmptyState>
      ) : (
        <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
          {documents.map(d => (
            <FeatureRow key={d.id} iconName="document"
              title={d.title}
              subtitle={`${d.category} • ${formatThaiDateShort(d.created_at)}${d.note ? ' • ' + d.note : ''}`} />
          ))}
        </Card>
      )}
      <SectionHeading>เพิ่มเอกสาร</SectionHeading>
      <Card>
        <FieldLabel>ชื่อเอกสาร</FieldLabel>
        <Input value={title} onChangeText={setTitle} placeholder="เช่น ผลตรวจเลือดครั้งที่ 2" />
        <FieldLabel>หมวดหมู่</FieldLabel>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
          {DOC_CATEGORIES.map(c => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />)}
        </View>
        <FieldLabel>โน้ต (ไม่บังคับ)</FieldLabel>
        <Input value={note} onChangeText={setNote} placeholder="เช่น เก็บไว้ที่กระเป๋าเตรียมคลอด" />
        <Button title="+ เพิ่มเอกสาร" onPress={addDoc} busy={busy} disabled={!title.trim()} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sub: { fontSize: 14, color: colors.inkSoft, marginBottom: 16 },
});
