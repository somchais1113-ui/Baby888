import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../supabaseClient';
import { formatThaiDate, dateKey, addDays, gaFromLmp } from '../lib/gestationalAge';
import { countUnseenCareChanges } from '../lib/careChanges';
import ScreenHeader from '../components/ScreenHeader';
import { TopLine, Card, CardLabel, CardText, FeatureRow, Input, FieldLabel, Button, DateField, CheckBox, EmptyState } from '../components/ui';
import { colors } from '../theme';

import ShoppingListScreen from './ShoppingListScreen';
import DoctorQuestionsScreen from './DoctorQuestionsScreen';
import HospitalsScreen from './HospitalsScreen';
import DocumentsScreen from './DocumentsScreen';
import AncTimelineScreen from './AncTimelineScreen';

const DEFAULT_CHECKLIST = [
  { t: 'บัตรประชาชน', done: false },
  { t: 'สมุดฝากครรภ์', done: false },
  { t: 'ผลตรวจเดิม', done: false },
];

export default function CareScreen({ session, data }) {
  const navigation = useNavigation();
  const { pregnancy, appointments, shoppingItems, doctorQuestions, hospitalLinks, documents, partner, me, refresh } = data;
  const [view, setView] = useState('hub');
  const [activeId, setActiveId] = useState(null);
  const [form, setForm] = useState({ date: addDays(new Date(), 5), time: new Date(1970, 0, 1, 9, 30), hospital: '', dept: 'ฝากครรภ์', type: '', doctor: '' });
  const [notesAfter, setNotesAfter] = useState('');
  const [busy, setBusy] = useState(false);

  const active = appointments.find(a => a.id === activeId);
  const nextAppt = appointments[0];
  const currentWeek = pregnancy ? gaFromLmp(new Date(pregnancy.lmp_date), new Date()).weeks : 0;
  const notBoughtCount = shoppingItems.filter(i => i.status !== 'bought').length;

  const [unseenSnapshot] = useState(() => countUnseenCareChanges(data, session.user.id, me?.last_seen_care_at));
  const markedSeen = useRef(false);
  useEffect(() => {
    if (!markedSeen.current) {
      markedSeen.current = true;
      supabase.from('profiles').update({ last_seen_care_at: new Date().toISOString() }).eq('id', session.user.id);
    }
  }, [session.user.id]);

  async function createAppt() {
    setBusy(true);
    const hh = String(form.time.getHours()).padStart(2, '0');
    const mm = String(form.time.getMinutes()).padStart(2, '0');
    await supabase.from('appointments').insert({
      couple_id: pregnancy.couple_id,
      created_by: session.user.id,
      appt_date: dateKey(form.date),
      appt_time: `${hh}:${mm}`,
      hospital: form.hospital || 'ยังไม่ระบุ',
      department: form.dept,
      doctor: form.doctor || 'ยังไม่ระบุ',
      visit_type: form.type || 'นัดหมาย',
      checklist: DEFAULT_CHECKLIST,
    });
    setBusy(false);
    setView('list');
    refresh();
  }

  async function toggleItem(idx) {
    const checklist = active.checklist.map((c, i) => i === idx ? { ...c, done: !c.done } : c);
    await supabase.from('appointments').update({ checklist }).eq('id', active.id);
    refresh();
  }

  async function saveNotesAfter() {
    await supabase.from('appointments').update({ notes_after: notesAfter }).eq('id', active.id);
  }

  if (view === 'shopping') {
    return <ShoppingListScreen coupleId={pregnancy.couple_id} userId={session.user.id} partner={partner}
      currentWeek={currentWeek} items={shoppingItems} refresh={refresh} onBack={() => setView('hub')} />;
  }
  if (view === 'questions') {
    return <DoctorQuestionsScreen coupleId={pregnancy.couple_id} userId={session.user.id}
      questions={doctorQuestions} refresh={refresh} onBack={() => setView('hub')} />;
  }
  if (view === 'hospitals') {
    return <HospitalsScreen coupleId={pregnancy.couple_id} hospitalLinks={hospitalLinks} refresh={refresh} onBack={() => setView('hub')} />;
  }
  if (view === 'documents') {
    return <DocumentsScreen coupleId={pregnancy.couple_id} userId={session.user.id} documents={documents} refresh={refresh} onBack={() => setView('hub')} />;
  }
  if (view === 'anc') {
    return <AncTimelineScreen currentWeek={currentWeek} onBack={() => setView('hub')} />;
  }

  if (view === 'create') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <TopLine title="เพิ่มนัดหมาย" onBack={() => setView('list')} />
        <DateField label="วันที่" value={form.date} onChange={d => setForm({ ...form, date: d })} mode="date" />
        <DateField label="เวลา" value={form.time} onChange={t => setForm({ ...form, time: t })} mode="time" />
        <FieldLabel>โรงพยาบาล</FieldLabel>
        <Input value={form.hospital} onChangeText={v => setForm({ ...form, hospital: v })} placeholder="เช่น โรงพยาบาล..." />
        <FieldLabel>แผนก</FieldLabel>
        <Input value={form.dept} onChangeText={v => setForm({ ...form, dept: v })} />
        <FieldLabel>ประเภทการนัด</FieldLabel>
        <Input value={form.type} onChangeText={v => setForm({ ...form, type: v })} placeholder="เช่น ฝากครรภ์ครั้งที่ 6" />
        <Button title="บันทึกนัดหมาย" onPress={createAppt} busy={busy} />
      </ScrollView>
    );
  }

  if (view === 'detail' && active) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <TopLine title={active.visit_type} onBack={() => setView('list')} />
        <Card>
          <CardText><Text style={{ fontWeight: '700' }}>{formatThaiDate(active.appt_date)}</Text> เวลา {active.appt_time}</CardText>
          <CardText>{active.hospital} • {active.department}</CardText>
          <CardText>แพทย์: {active.doctor}</CardText>
        </Card>
        <Text style={styles.sectionLabel}>ก่อนออกจากบ้าน</Text>
        <Card>
          {active.checklist.map((c, i) => (
            <Pressable key={i} onPress={() => toggleItem(i)} style={styles.checklistRow}>
              <CheckBox checked={c.done} onPress={() => toggleItem(i)} />
              <Text style={[styles.checklistText, c.done && styles.doneText]}>{c.t}</Text>
            </Pressable>
          ))}
        </Card>
        <Text style={styles.sectionLabel}>หลังจากพบคุณหมอ</Text>
        <Input
          placeholder="วันนี้คุณหมอบอกอะไรที่อยากจำไหม?"
          defaultValue={active.notes_after || ''}
          onChangeText={setNotesAfter}
          onBlur={saveNotesAfter}
          multiline
        />
      </ScrollView>
    );
  }

  if (view === 'list') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <TopLine title="นัดหมาย" onBack={() => setView('hub')} />
        {appointments.length === 0 ? (
          <EmptyState>ยังไม่มีนัดครั้งถัดไป</EmptyState>
        ) : appointments.map(a => (
          <Pressable key={a.id} onPress={() => { setActiveId(a.id); setView('detail'); }}>
            <Card compact>
              <Text style={{ fontSize: 15, fontWeight: '750', color: colors.ink }}>{a.visit_type}</Text>
              <CardText style={{ marginTop: 2 }}>{formatThaiDate(a.appt_date)} • {a.hospital}</CardText>
            </Card>
          </Pressable>
        ))}
        <Button title="+ เพิ่มนัดหมาย" onPress={() => setView('create')} style={{ marginTop: 6 }} />
      </ScrollView>
    );
  }

  // hub
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <ScreenHeader title="การดูแล" subtitle="สิ่งที่กำลังจะมาถึง และเส้นทางการดูแลของคุณ" session={session} onAvatarPress={() => navigation.navigate('Profile')} />

      {unseenSnapshot > 0 && (
        <Card compact accent="sage">
          <CardText>มีการเปลี่ยนแปลง {unseenSnapshot} รายการตั้งแต่คุณเข้ามาครั้งล่าสุด</CardText>
        </Card>
      )}

      <Pressable onPress={() => setView('list')}>
        <Card compact accent="sage">
          <CardLabel>นัดหมาย</CardLabel>
          {nextAppt ? (
            <>
              <Text style={{ fontSize: 16, fontWeight: '750', color: colors.ink }}>{nextAppt.visit_type}</Text>
              <CardText>{formatThaiDate(nextAppt.appt_date)}</CardText>
            </>
          ) : <CardText>ยังไม่มีนัด</CardText>}
        </Card>
      </Pressable>

      <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <FeatureRow iconName="route" iconTint="butter" title="เส้นทางฝากครรภ์ไทย" subtitle="ดูช่วงนัดสำคัญตลอดการตั้งครรภ์" onPress={() => setView('anc')} />
        <FeatureRow iconName="hospital" title="โรงพยาบาลของฉัน" subtitle="สิทธิ ฝากครรภ์ และวางแผนคลอด" onPress={() => setView('hospitals')} />
        <FeatureRow iconName="question" iconTint="peach" title="คำถามสำหรับคุณหมอ" subtitle={`${doctorQuestions.length} ข้อที่บันทึกไว้`} onPress={() => setView('questions')} />
        <FeatureRow iconName="document" title="เอกสาร" subtitle={`${documents.length} รายการ`} onPress={() => setView('documents')} />
        <FeatureRow iconName="bag" iconTint="butter" title="ของที่ต้องเตรียม/ต้องซื้อ" subtitle={`${notBoughtCount} รายการที่ยังไม่ได้ซื้อ`} onPress={() => setView('shopping')} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 12.5, fontWeight: '800', color: '#7D756F', textTransform: 'uppercase', letterSpacing: 0.3, marginVertical: 10 },
  checklistRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  checklistText: { fontSize: 15, color: colors.ink },
  doneText: { color: colors.inkFaint, textDecorationLine: 'line-through' },
});
