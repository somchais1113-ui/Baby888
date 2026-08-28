import { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { Input, Button } from '../components/ui';
import { colors } from '../theme';

export default function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  async function submit() {
    setErr(''); setInfo(''); setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setInfo('สมัครสำเร็จ — ถ้าเปิดยืนยันอีเมลไว้ กรุณาเช็กกล่องจดหมายก่อนเข้าสู่ระบบ');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (e2) {
      setErr(e2.message || 'เกิดข้อผิดพลาด');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Image source={require('../../assets/images/welcome-hero.png')} style={styles.hero} resizeMode="cover" />
        <View style={{ paddingHorizontal: 26, alignItems: 'center' }}>
          <View style={styles.logoMark}><Text style={styles.logoText}>9</Text></View>
          <Text style={styles.brandName}>NINE</Text>
          <Text style={styles.heading}>ท้องแล้ว ต้องทำอะไรต่อ?</Text>
        </View>
        <View style={{ paddingHorizontal: 24, paddingTop: 18 }}>
          <Text style={styles.copy}>ผู้ช่วยดูแลครรภ์ที่ช่วยวางแผนทีละขั้น ให้คุณและคนข้าง ๆ ดูแลกันได้ง่ายขึ้น</Text>
          <Input placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
          <Input placeholder="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)" secureTextEntry value={password} onChangeText={setPassword} />
          {!!err && <Text style={styles.error}>{err}</Text>}
          {!!info && <Text style={styles.info}>{info}</Text>}
          <Button
            title={busy ? 'กำลังดำเนินการ...' : (mode === 'signup' ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ')}
            icon={busy ? undefined : 'arrowRight'}
            onPress={submit}
            busy={busy}
            disabled={!email || password.length < 6}
          />
          <Pressable onPress={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setErr(''); setInfo(''); }} style={{ alignItems: 'center', paddingVertical: 14 }}>
            <Text style={{ color: colors.sageDeep, fontWeight: '650', fontSize: 14 }}>
              {mode === 'signup' ? 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ' : 'ยังไม่มีบัญชี? สมัครสมาชิก'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', aspectRatio: 1.15 },
  logoMark: {
    width: 66, height: 66, borderRadius: 22, backgroundColor: colors.sageInk,
    alignItems: 'center', justifyContent: 'center', marginTop: -10, marginBottom: 12,
    shadowColor: 'rgba(85,112,91,0.3)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 1, shadowRadius: 16, elevation: 4,
  },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 28 },
  brandName: { fontSize: 24, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  heading: { fontSize: 19, fontWeight: '800', color: colors.ink, textAlign: 'center', lineHeight: 26 },
  copy: { fontSize: 14, color: colors.inkSoft, textAlign: 'center', lineHeight: 21, marginBottom: 18 },
  error: { color: colors.error, fontSize: 13, marginBottom: 10 },
  info: { color: colors.sageInk, fontSize: 13.5, marginBottom: 10, lineHeight: 19 },
});
