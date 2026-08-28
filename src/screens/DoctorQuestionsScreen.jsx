import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { TopLine, Card, Input, Button, CheckBox } from '../components/ui';
import { colors } from '../theme';

export default function DoctorQuestionsScreen({ coupleId, userId, questions, refresh, onBack }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  async function addQuestion() {
    if (!text.trim()) return;
    setBusy(true);
    await supabase.from('doctor_questions').insert({ couple_id: coupleId, created_by: userId, question: text.trim() });
    setText(''); setBusy(false);
    refresh();
  }

  async function toggleAsked(q) {
    await supabase.from('doctor_questions').update({ asked: !q.asked }).eq('id', q.id);
    refresh();
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <TopLine title="คำถามสำหรับคุณหมอ" onBack={onBack} />
      <Text style={styles.sub}>เก็บคำถามไว้ทีละข้อ แล้วดูรวมทั้งหมดตอนถึงนัด</Text>
      <Card>
        {questions.length === 0 ? (
          <Text style={{ color: colors.inkSoft, fontSize: 14.5 }}>ยังไม่มีคำถาม ลองพิมพ์ด้านล่าง</Text>
        ) : questions.map(q => (
          <Pressable key={q.id} onPress={() => toggleAsked(q)} style={styles.row}>
            <CheckBox checked={q.asked} onPress={() => toggleAsked(q)} />
            <Text style={[styles.qText, q.asked && styles.doneText]}>{q.question}</Text>
          </Pressable>
        ))}
      </Card>
      <Input placeholder="พิมพ์คำถามแล้วกดเพิ่ม" value={text} onChangeText={setText} />
      <Button title="เพิ่มคำถาม" variant="outline" onPress={addQuestion} busy={busy} disabled={!text.trim()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sub: { fontSize: 14, color: colors.inkSoft, marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  qText: { fontSize: 15, color: colors.ink, flex: 1 },
  doneText: { color: colors.inkFaint, textDecorationLine: 'line-through' },
});
