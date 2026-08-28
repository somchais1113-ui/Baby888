import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../supabaseClient';
import { BENEFIT_OPTIONS, BENEFIT_ITEMS } from '../lib/careData';
import ScreenHeader from '../components/ScreenHeader';
import { TopLine, Card, CardLabel, CardText, SectionHeading, Chip, FeatureRow, Badge } from '../components/ui';
import { colors } from '../theme';

export default function BenefitsScreen({ session, data }) {
  const navigation = useNavigation();
  const { pregnancy, benefitSelection, refresh } = data;
  const [detailId, setDetailId] = useState(null);
  const programs = benefitSelection?.programs || [];

  async function toggleProgram(id) {
    let next;
    if (id === 'unsure') next = ['unsure'];
    else {
      next = programs.filter(p => p !== 'unsure');
      next = next.includes(id) ? next.filter(p => p !== id) : [...next, id];
    }
    await supabase.from('benefit_selections').upsert({
      couple_id: pregnancy.couple_id, programs: next, updated_at: new Date().toISOString(),
    }, { onConflict: 'couple_id' });
    refresh();
  }

  if (detailId) {
    const item = BENEFIT_ITEMS.find(i => i.id === detailId);
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <TopLine title={item.label} onBack={() => setDetailId(null)} />
        <Badge>DEMO — ยังไม่เชื่อมข้อมูลทางการ</Badge>
        <Card style={{ marginTop: 12 }}>
          <CardLabel>ต้องเตรียมอะไร</CardLabel>
          <CardText>สมุดฝากครรภ์ • บัตรประชาชน • เอกสารรับรองจากโรงพยาบาล (รายการตัวอย่าง)</CardText>
        </Card>
        <Card>
          <CardLabel>ขอได้เมื่อไหร่</CardLabel>
          <CardText>โดยทั่วไปยื่นได้หลังจากมีเอกสารครบตามเงื่อนไข ระยะเวลาที่แน่นอนต้องตรวจสอบกับหน่วยงานเจ้าของสิทธิ</CardText>
        </Card>
        <Card>
          <CardLabel>ยื่นผ่านช่องทางไหน</CardLabel>
          <CardText>สำนักงานที่เกี่ยวข้อง หรือช่องทางออนไลน์ของหน่วยงาน (ตัวอย่าง)</CardText>
        </Card>
        <Card>
          <CardLabel>จำนวนเงิน / สิทธิที่ได้รับ</CardLabel>
          <CardText style={{ color: colors.inkFaint }}>ยังไม่ระบุจำนวนจริงในเวอร์ชันนี้ — ต้องเชื่อมกับแหล่งข้อมูลทางการก่อนใช้งานจริง</CardText>
        </Card>
        <Text style={styles.sourceNote}>อ้างอิง: สำนักงานประกันสังคม (ตัวอย่าง) • ยังไม่มีข้อมูลยืนยัน</Text>
      </ScrollView>
    );
  }

  const subtitle = programs.length
    ? BENEFIT_OPTIONS.find(b => b.id === programs[0])?.label + (programs.length > 1 ? ` +${programs.length - 1}` : '')
    : 'ยังไม่ได้เลือกสิทธิ';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <ScreenHeader title="สิทธิของฉัน" subtitle={subtitle} session={session} onAvatarPress={() => navigation.navigate('Profile')} />
      <SectionHeading>สิทธิของคุณ</SectionHeading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {BENEFIT_OPTIONS.map(b => (
          <Chip key={b.id} label={b.label} active={programs.includes(b.id)} onPress={() => toggleProgram(b.id)} />
        ))}
      </View>
      <SectionHeading>สิทธิที่เกี่ยวกับการตั้งครรภ์</SectionHeading>
      <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        {BENEFIT_ITEMS.map((it, index) => (
          <FeatureRow
            key={it.id}
            iconName="shield"
            iconTint={index % 3 === 1 ? 'peach' : index % 3 === 2 ? 'butter' : 'sage'}
            title={it.label}
            subtitle="แตะเพื่อดูเอกสารและเงื่อนไข"
            onPress={() => setDetailId(it.id)}
          />
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sourceNote: { fontSize: 13, color: colors.inkFaint, backgroundColor: colors.surfaceMuted, padding: 12, borderRadius: 14, lineHeight: 19 },
});
