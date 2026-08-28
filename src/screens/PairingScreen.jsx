import { useState } from 'react';
import { View, Text, Image, ScrollView, Share, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { Card, CardLabel, CardText, Input, Button } from '../components/ui';
import Icon from '../components/Icon';
import { colors, radius } from '../theme';

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export default function PairingScreen({ session, onPaired }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [myCode, setMyCode] = useState('');
  const [joinCode, setJoinCode] = useState('');

  async function createCouple() {
    setBusy(true); setErr('');
    try {
      const code = randomCode();
      const { data, error } = await supabase.from('couples').insert({ code, created_by: session.user.id }).select().single();
      if (error) throw error;
      const { error: upErr } = await supabase.from('profiles').update({ couple_id: data.id }).eq('id', session.user.id);
      if (upErr) throw upErr;
      setMyCode(code);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function shareCode() {
    try {
      await Share.share({ message: `มาจับคู่กันในแอป NINE ด้วยรหัสนี้: ${myCode}\nเปิดแอป NINE แล้วกรอกรหัสนี้ในขั้นตอน "มีรหัสอยู่แล้ว"` });
    } catch { /* ผู้ใช้ปิดหน้าต่างแชร์ */ }
  }

  async function joinCouple() {
    setBusy(true); setErr('');
    try {
      const code = joinCode.trim().toUpperCase();
      const { data, error } = await supabase.from('couples').select('*').eq('code', code).maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('ไม่พบรหัสนี้ ตรวจสอบอีกครั้ง');
      const { error: upErr } = await supabase.from('profiles').update({ couple_id: data.id }).eq('id', session.user.id);
      if (upErr) throw upErr;
      onPaired();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Image source={require('../../assets/images/frame-pairing.png')} style={styles.frame} resizeMode="cover" />
      <View style={styles.overlay}>
        <Text style={styles.heading}>มีคนข้าง ๆ ช่วยกัน จะง่ายขึ้น</Text>
        <Text style={styles.copy}>จับคู่กับคนที่คุณไว้ใจ เพื่อดูนัดหมาย ความรู้สึก และสิ่งที่ต้องเตรียมร่วมกัน</Text>

        <Card>
          <View style={styles.featureIconPeach}><Icon name="heart" size={21} color={colors.peachInk} /></View>
          <CardLabel>สร้างรหัสเชิญ</CardLabel>
          {myCode ? (
            <>
              <CardText>ส่งรหัสนี้ให้อีกฝ่าย แล้วให้นำไปกรอกในขั้นตอน "มีรหัสอยู่แล้ว"</CardText>
              <View style={styles.codeBadge}><Text style={styles.codeText}>{myCode}</Text></View>
              <Button title="แชร์รหัสนี้" variant="outline" onPress={shareCode} style={{ marginTop: 13 }} />
              <Button title="ไปต่อ" icon="arrowRight" onPress={onPaired} style={{ marginTop: 10 }} />
            </>
          ) : (
            <>
              <CardText>สร้างรหัส 6 หลัก แล้วส่งให้อีกฝ่ายเพื่อเชื่อมข้อมูลของทั้งคู่</CardText>
              <Button title="สร้างรหัสเชิญ" icon="arrowRight" onPress={createCouple} busy={busy} style={{ marginTop: 12 }} />
            </>
          )}
        </Card>

        {!myCode && (
          <Card>
            <View style={styles.featureIconButter}><Icon name="sparkle" size={21} color="#A57925" /></View>
            <CardLabel>มีรหัสอยู่แล้ว</CardLabel>
            <Input placeholder="เช่น A1B2C3" autoCapitalize="characters" maxLength={6} value={joinCode} onChangeText={setJoinCode} />
            <Button title="เข้าร่วมด้วยรหัส" variant="outline" onPress={joinCouple} disabled={!joinCode} busy={busy} />
          </Card>
        )}

        {!!err && <Text style={styles.error}>{err}</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 1.5 },
  overlay: { paddingHorizontal: 22, paddingTop: 20 },
  heading: { fontSize: 19, fontWeight: '800', color: colors.ink, marginBottom: 8, lineHeight: 26 },
  copy: { fontSize: 14, color: colors.inkSoft, lineHeight: 21, marginBottom: 18 },
  featureIconPeach: { width: 40, height: 40, borderRadius: 15, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  featureIconButter: { width: 40, height: 40, borderRadius: 15, backgroundColor: colors.butterSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  codeBadge: { alignSelf: 'flex-start', backgroundColor: colors.sageSoft, borderRadius: radius.sm, paddingVertical: 11, paddingHorizontal: 20, marginTop: 12 },
  codeText: { fontSize: 20, fontWeight: '800', color: colors.sageDeep, letterSpacing: 3 },
  error: { color: colors.error, fontSize: 13, marginTop: 4 },
});
