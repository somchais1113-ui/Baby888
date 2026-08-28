import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { ANC_VISITS } from '../lib/careData';
import { TopLine } from '../components/ui';
import { colors, radius } from '../theme';

function parseWindowContains(windowText, week) {
  const nums = windowText.match(/\d+/g);
  if (!nums) return false;
  if (nums.length === 1) return week >= parseInt(nums[0], 10);
  return week >= parseInt(nums[0], 10) && week <= parseInt(nums[1], 10);
}

export default function AncTimelineScreen({ currentWeek, onBack }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <TopLine title="เส้นทางฝากครรภ์ไทย" onBack={onBack} />
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>ข้อมูลตัวอย่างเพื่อการออกแบบ</Text>
        <Text style={styles.bannerText}>อ้างอิงกรอบแนวทางฝากครรภ์คุณภาพ 8 ครั้งของกรมอนามัยเพื่อการออกแบบเท่านั้น โรงพยาบาลของคุณอาจนัดแตกต่างกัน โปรดยึดตามคำแนะนำของคุณหมอเป็นหลัก</Text>
      </View>
      {ANC_VISITS.map(v => {
        const isCurrent = currentWeek != null && parseWindowContains(v.window, currentWeek);
        return (
          <View key={v.n} style={[styles.row, isCurrent && styles.rowCurrent]}>
            <View style={styles.numBadge}><Text style={styles.numText}>{v.n}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>ครั้งที่ {v.n} • {v.window}</Text>
              <Text style={styles.purpose}>{v.purpose}</Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.butterSoft, borderRadius: radius.md, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#F3E2A9' },
  bannerTitle: { fontSize: 14.5, fontWeight: '700', color: '#715C28', marginBottom: 4 },
  bannerText: { fontSize: 13.5, color: '#715C28', lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 10, borderRadius: 12 },
  rowCurrent: { backgroundColor: colors.sageSoft, paddingHorizontal: 8 },
  numBadge: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  numText: { fontWeight: '700', color: colors.ink },
  title: { fontSize: 15, fontWeight: '750', color: colors.ink },
  purpose: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2, lineHeight: 17 },
});
