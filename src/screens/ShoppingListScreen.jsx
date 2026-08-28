import { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { supabase } from '../supabaseClient';
import { SHOPPING_CATEGORIES } from '../lib/shopping';
import { relTime } from '../lib/gestationalAge';
import { TopLine, Card, CardLabel, CardText, SectionHeading, Chip, Input, Button, CheckBox, EmptyState } from '../components/ui';
import { colors } from '../theme';

const NEXT_STATUS = { not_started: 'planned', planned: 'bought', bought: 'not_started' };

export default function ShoppingListScreen({ coupleId, userId, partner, currentWeek, items, refresh, onBack }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('essential');
  const [week, setWeek] = useState('');
  const [busy, setBusy] = useState(false);

  const total = items.length;
  const bought = items.filter(i => i.status === 'bought').length;
  const pct = total ? Math.round((bought / total) * 100) : 0;
  const dueItems = items.filter(i => i.status !== 'bought' && i.recommended_week && currentWeek >= i.recommended_week);

  async function cycleStatus(item) {
    const next = NEXT_STATUS[item.status || 'not_started'];
    const patch = { status: next };
    if (next === 'bought') {
      patch.bought = true; patch.bought_by = userId; patch.bought_at = new Date().toISOString();
    } else {
      patch.bought = false; patch.bought_by = null; patch.bought_at = null;
    }
    await supabase.from('shopping_items').update(patch).eq('id', item.id);
    refresh();
  }

  async function addItem() {
    if (!name.trim()) return;
    setBusy(true);
    await supabase.from('shopping_items').insert({
      couple_id: coupleId, created_by: userId, name: name.trim(), category,
      recommended_week: week ? parseInt(week, 10) : null, status: 'not_started', bought: false,
    });
    setName(''); setWeek(''); setBusy(false);
    refresh();
  }

  function metaLine(it) {
    const isDue = it.status !== 'bought' && it.recommended_week && currentWeek >= it.recommended_week;
    if (it.status === 'bought') {
      const who = it.bought_by === userId ? 'คุณ' : (partner?.display_name || partner?.email || 'คู่ของคุณ');
      return <Text style={styles.meta}>ซื้อแล้วโดย{who} • {relTime(it.bought_at)}</Text>;
    }
    if (it.status === 'planned') return <Text style={styles.metaPlanned}>กำลังจะซื้อ/จองไว้แล้ว</Text>;
    if (it.recommended_week) return <Text style={[styles.meta, isDue && styles.metaDue]}>{isDue ? 'ถึงเวลาแล้ว • ' : ''}แนะนำเริ่มเตรียมช่วงสัปดาห์ที่ {it.recommended_week}</Text>;
    return null;
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <TopLine title="ของที่ต้องเตรียม/ต้องซื้อ" onBack={onBack} />
      <Text style={styles.sub}>แตะเพื่อวนสถานะ: ยังไม่ซื้อ → กำลังจะซื้อ → ซื้อแล้ว</Text>

      <Card compact>
        <CardLabel>ความคืบหน้า</CardLabel>
        <CardText>ซื้อแล้ว {bought} จาก {total} รายการ</CardText>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${pct}%` }]} /></View>
      </Card>

      {dueItems.length > 0 && (
        <Card compact accent="coral">
          <CardLabel>ถึงเวลาเตรียมแล้ว</CardLabel>
          <CardText>{dueItems.map(i => i.name).join(', ')}</CardText>
        </Card>
      )}

      {SHOPPING_CATEGORIES.map(cat => {
        const catItems = items.filter(i => i.category === cat.key);
        if (!catItems.length) return null;
        return (
          <View key={cat.key}>
            <SectionHeading>{cat.label} • {cat.hint}</SectionHeading>
            <Card style={{ paddingVertical: 4 }}>
              {catItems.map(it => (
                <Pressable key={it.id} onPress={() => cycleStatus(it)} style={styles.itemRow}>
                  <CheckBox state={it.status} onPress={() => cycleStatus(it)} />
                  <View style={{ flex: 1 }}>
                    <Text style={it.status === 'bought' ? styles.doneText : styles.itemName}>{it.name}</Text>
                    {metaLine(it)}
                  </View>
                </Pressable>
              ))}
            </Card>
          </View>
        );
      })}

      {total === 0 && <EmptyState>ยังไม่มีรายการ ลองเพิ่มด้านล่างได้เลย</EmptyState>}

      <SectionHeading>เพิ่มรายการใหม่</SectionHeading>
      <Card>
        <Input placeholder="ชื่อสิ่งของ เช่น ผ้าห่อตัวเด็ก" value={name} onChangeText={setName} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
          {SHOPPING_CATEGORIES.map(c => (
            <Chip key={c.key} label={c.label} active={category === c.key} onPress={() => setCategory(c.key)} />
          ))}
        </View>
        <Input placeholder="แนะนำเริ่มเตรียมช่วงสัปดาห์ที่ (ไม่บังคับ)" keyboardType="number-pad" value={week} onChangeText={setWeek} />
        <Button title="+ เพิ่มรายการ" onPress={addItem} busy={busy} disabled={!name.trim()} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sub: { fontSize: 14, color: colors.inkSoft, marginBottom: 16 },
  progressTrack: { height: 6, backgroundColor: colors.surfaceMuted, borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.sage, borderRadius: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  itemName: { fontSize: 15, color: colors.ink },
  doneText: { fontSize: 15, color: colors.inkFaint, textDecorationLine: 'line-through' },
  meta: { fontSize: 11.5, color: colors.inkFaint, marginTop: 2 },
  metaDue: { color: colors.peachInk, fontWeight: '700' },
  metaPlanned: { fontSize: 11.5, color: '#8F6423', fontWeight: '650', marginTop: 2 },
});
