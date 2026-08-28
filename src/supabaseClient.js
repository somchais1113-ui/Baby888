import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// ใส่ค่าจากโปรเจกต์ Supabase ของคุณที่นี่ (โปรเจกต์เดียวกับที่ใช้กับ nine-sync ได้เลย
// ใช้ฐานข้อมูล/ตารางชุดเดียวกัน ไม่ต้องรัน schema.sql ซ้ำถ้าตั้งค่าไว้แล้ว)
const SUPABASE_URL = 'https://detvrchwmedexphzxymd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2-eAm4MDguzRdzwz8NYDMA_3YeRj9ax';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // ไม่มี URL redirect บนมือถือ
  },
});
