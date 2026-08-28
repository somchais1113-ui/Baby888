import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { formatThaiDate } from '../lib/gestationalAge';
import { Card, FeatureRow, Button, ScreenTitle } from '../components/ui';
import { colors } from '../theme';

export default function ProfileScreen({ session, data }) {
  const { pregnancy, partner } = data;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <ScreenTitle>โปรไฟล์</ScreenTitle>

      <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        <FeatureRow iconName="user" title="บัญชีของฉัน" subtitle={session.user.email} />
        <FeatureRow
          iconName="heart" iconTint="peach" title="คู่ของฉัน"
          subtitle={partner ? (partner.display_name || partner.email) : 'ยังไม่มีใครเข้าร่วมด้วยรหัสของคุณ'}
        />
        {pregnancy && (
          <FeatureRow iconName="calendar" iconTint="butter" title="การตั้งครรภ์" subtitle={`กำหนดคลอด ${formatThaiDate(pregnancy.edd_date)}`} />
        )}
      </Card>

      <Text style={styles.note}>ข้อมูล mood นัดหมาย และบันทึก จะซิงก์และมองเห็นได้ทั้งสองคนที่จับคู่กันเท่านั้น</Text>

      <Button title="ออกจากระบบ" variant="outline" onPress={() => supabase.auth.signOut()} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  note: {
    fontSize: 13, color: colors.inkFaint, backgroundColor: colors.surfaceMuted,
    padding: 12, borderRadius: 14, lineHeight: 19, marginTop: 4, marginBottom: 20,
  },
});
