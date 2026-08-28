import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEvent } from 'expo';
import { useKeepAwake } from 'expo-keep-awake';
import { useVideoPlayer, VideoView } from 'expo-video';
import Icon from '../components/Icon';
import { colors, radius } from '../theme';
import { loadCameraConfig, saveCameraConfig, videoSourceFromUrl } from '../lib/cameraConfig';

function RoundControl({ icon, label, active = false, disabled = false, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.controlWrap, disabled && { opacity: 0.38 }, pressed && !disabled && { opacity: 0.72 }]}
    >
      <View style={[styles.controlCircle, active && styles.controlCircleActive]}>
        <Icon name={icon} size={20} color={active ? '#102319' : '#fff'} />
      </View>
      <Text style={styles.controlLabel}>{label}</Text>
    </Pressable>
  );
}

function SetupPanel({ initial, onSaved, onCancel }) {
  const [name, setName] = useState(initial.name);
  const [streamUrl, setStreamUrl] = useState(initial.streamUrl);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSave() {
    const trimmed = streamUrl.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      setMessage('ตอนนี้ Camera Mode รองรับ URL แบบ http:// หรือ https:// จาก bridge');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const next = await saveCameraConfig({ ...initial, name, streamUrl: trimmed });
      onSaved(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.setupCard}>
      <View style={styles.setupHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.setupTitle}>ตั้งค่า Mi Camera</Text>
          <Text style={styles.setupSub}>ใส่ HLS URL ที่ออกจาก local bridge / go2rtc เพื่อให้ NINE เปิดภาพ Live ได้</Text>
        </View>
        <Pressable onPress={onCancel} style={styles.closeBtn} accessibilityLabel="ปิดการตั้งค่ากล้อง">
          <Icon name="close" size={18} color={colors.inkSoft} />
        </Pressable>
      </View>

      <Text style={styles.fieldLabel}>ชื่อกล้อง</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="เช่น ห้องน้อง"
        placeholderTextColor={colors.inkFaint}
        style={styles.input}
      />

      <Text style={styles.fieldLabel}>Live stream URL</Text>
      <TextInput
        value={streamUrl}
        onChangeText={setStreamUrl}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        placeholder="https://your-bridge.example/live/camera.m3u8"
        placeholderTextColor={colors.inkFaint}
        style={[styles.input, { minHeight: 78, textAlignVertical: 'top' }]}
        multiline
      />
      {!!message && <Text style={styles.validation}>{message}</Text>}

      <View style={styles.noteBox}>
        <Icon name="info" size={17} color={colors.sageDeep} />
        <Text style={styles.noteText}>
          NINE ไม่บันทึกวิดีโอซ้ำ วิดีโอ 24/7 ให้ Mi Camera / MicroSD ทำหน้าที่เดิมต่อไป เพื่อลดค่าเก็บข้อมูลและรักษาความเป็นส่วนตัว
        </Text>
      </View>

      <Pressable disabled={saving} onPress={handleSave} style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.84 }, saving && { opacity: 0.6 }]}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>บันทึกและเชื่อมต่อ</Text>}
      </Pressable>
    </View>
  );
}

export default function CameraScreen({ navigation }) {
  useKeepAwake('nine-baby-camera');

  const videoRef = useRef(null);
  const [config, setConfig] = useState({ name: 'ห้องน้อง', streamUrl: '', recordingLabel: 'Mi Camera · MicroSD' });
  const [configLoaded, setConfigLoaded] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [muted, setMuted] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);

  const player = useVideoPlayer(null, p => {
    p.loop = false;
    p.muted = false;
  });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status, error: null });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  useEffect(() => {
    let alive = true;
    loadCameraConfig().then(value => {
      if (!alive) return;
      setConfig(value);
      setConfigLoaded(true);
      if (!value.streamUrl) setShowSetup(true);
    });
    return () => { alive = false; };
  }, []);

  const connect = useCallback(async (nextConfig = config) => {
    const source = videoSourceFromUrl(nextConfig.streamUrl);
    setFirstFrame(false);
    if (!source) {
      player.pause();
      return;
    }
    try {
      await player.replaceAsync(source);
      player.muted = muted;
      player.play();
    } catch {
      // statusChange will expose the player error when the native player can provide one.
    }
  }, [config, muted, player]);

  useEffect(() => {
    if (configLoaded && config.streamUrl) connect(config);
  }, [configLoaded]); // connect only once after persisted config is loaded

  const handleSaved = useCallback(async next => {
    setConfig(next);
    setShowSetup(false);
    await connect(next);
  }, [connect]);

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    player.muted = next;
  }

  const hasStream = !!config.streamUrl;
  const live = hasStream && status === 'readyToPlay' && isPlaying;
  const loading = hasStream && status === 'loading';
  const failed = hasStream && status === 'error';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.topRow}>
            <Pressable onPress={() => navigation.goBack()} style={styles.topBtn} accessibilityLabel="กลับ">
              <Icon name="chevronLeft" size={20} color="#fff" />
            </Pressable>
            <View style={styles.topCenter}>
              <Text style={styles.cameraName}>{config.name}</Text>
              <View style={styles.statusLine}>
                <View style={[styles.statusDot, live ? styles.statusDotLive : failed ? styles.statusDotError : styles.statusDotIdle]} />
                <Text style={styles.statusText}>{live ? 'LIVE' : failed ? 'เชื่อมต่อไม่ได้' : loading ? 'กำลังเชื่อมต่อ…' : hasStream ? 'พร้อมเชื่อมต่อ' : 'ยังไม่ได้ตั้งค่า'}</Text>
              </View>
            </View>
            <Pressable onPress={() => setShowSetup(v => !v)} style={styles.topBtn} accessibilityLabel="ตั้งค่ากล้อง">
              <Icon name="settings" size={20} color="#fff" />
            </Pressable>
          </View>

          <View style={styles.videoCard}>
            {hasStream && (
              <VideoView
                ref={videoRef}
                style={styles.video}
                player={player}
                nativeControls={false}
                contentFit="contain"
                fullscreenOptions={{ enable: true }}
                onFirstFrameRender={() => setFirstFrame(true)}
              />
            )}

            {!hasStream && (
              <View style={styles.emptyVideo}>
                <View style={styles.cameraGlyph}><Icon name="camera" size={34} color="#D8E3DB" /></View>
                <Text style={styles.emptyTitle}>เชื่อม Mi Camera เพื่อเริ่มดูลูก</Text>
                <Text style={styles.emptySub}>แตะไอคอนตั้งค่าด้านขวาบน แล้วใส่ Live stream URL จาก bridge</Text>
                <Pressable onPress={() => setShowSetup(true)} style={styles.emptyAction}>
                  <Text style={styles.emptyActionText}>ตั้งค่ากล้อง</Text>
                </Pressable>
              </View>
            )}

            {hasStream && !firstFrame && (
              <View style={styles.videoOverlay}>
                {failed ? <Icon name="cameraOff" size={34} color="#fff" /> : <ActivityIndicator color="#fff" size="large" />}
                <Text style={styles.overlayTitle}>{failed ? 'เปิดภาพไม่ได้' : 'กำลังเปิดภาพจาก Mi Camera'}</Text>
                <Text style={styles.overlaySub}>{failed ? (error?.message || 'ตรวจสอบว่า bridge ออนไลน์และ URL ยังใช้งานได้') : 'หน้าจอจะไม่ดับระหว่างอยู่ใน Camera Mode'}</Text>
              </View>
            )}

            <View style={styles.liveBadge}>
              <View style={[styles.liveBadgeDot, { backgroundColor: live ? '#F37C72' : '#A6AAA7' }]} />
              <Text style={styles.liveBadgeText}>{live ? 'LIVE' : 'CAMERA'}</Text>
            </View>
          </View>

          <View style={styles.controls}>
            <RoundControl icon={muted ? 'volumeOff' : 'volume'} label={muted ? 'เปิดเสียง' : 'เสียง'} active={!muted && live} disabled={!hasStream} onPress={toggleSound} />
            <RoundControl icon="refresh" label="เชื่อมใหม่" disabled={!hasStream} onPress={() => connect(config)} />
            <RoundControl icon="fullscreen" label="เต็มจอ" disabled={!hasStream} onPress={() => videoRef.current?.enterFullscreen()} />
          </View>

          <View style={styles.recordingCard}>
            <View style={styles.recordingIcon}><Icon name="record" size={19} color={colors.peachInk} /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.recordingTitle}>บันทึกตลอดเวลาโดย Mi Camera</Text>
              <Text style={styles.recordingSub}>{config.recordingLabel} · NINE ทำหน้าที่ดูภาพ Live เท่านั้น</Text>
            </View>
            <View style={styles.recordingBadge}><Text style={styles.recordingBadgeText}>24/7</Text></View>
          </View>

          <View style={styles.keepAwakeCard}>
            <Icon name="sun" size={18} color={colors.sageDeep} />
            <Text style={styles.keepAwakeText}>Keep Awake เปิดอยู่ — หน้าจอจะไม่หลับระหว่างที่คุณอยู่ใน Camera Mode</Text>
          </View>

          {showSetup && (
            <SetupPanel initial={config} onSaved={handleSaved} onCancel={() => setShowSetup(false)} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#111814' },
  content: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 28 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  topBtn: { width: 42, height: 42, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.09)', alignItems: 'center', justifyContent: 'center' },
  topCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  cameraName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  statusLine: { marginTop: 3, flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 10 },
  statusDotLive: { backgroundColor: '#F37C72' },
  statusDotError: { backgroundColor: '#E8AA79' },
  statusDotIdle: { backgroundColor: '#8E9992' },
  statusText: { color: 'rgba(255,255,255,0.65)', fontSize: 11.5, fontWeight: '700' },
  videoCard: { aspectRatio: 16 / 10, overflow: 'hidden', borderRadius: 24, backgroundColor: '#070B09', position: 'relative', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  video: { ...StyleSheet.absoluteFillObject },
  emptyVideo: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  cameraGlyph: { width: 66, height: 66, borderRadius: 24, backgroundColor: '#1A251E', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { color: '#fff', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  emptySub: { color: 'rgba(255,255,255,0.55)', fontSize: 12.5, lineHeight: 18, textAlign: 'center', marginTop: 7 },
  emptyAction: { backgroundColor: '#DDEBDD', borderRadius: 100, paddingHorizontal: 18, paddingVertical: 10, marginTop: 16 },
  emptyActionText: { color: '#1C3425', fontWeight: '800', fontSize: 13 },
  videoOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,9,7,0.82)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 10 },
  overlayTitle: { color: '#fff', fontSize: 15.5, fontWeight: '800', textAlign: 'center' },
  overlaySub: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 17, textAlign: 'center' },
  liveBadge: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 100, backgroundColor: 'rgba(5,9,7,0.64)' },
  liveBadgeDot: { width: 7, height: 7, borderRadius: 10 },
  liveBadgeText: { color: '#fff', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.5 },
  controls: { flexDirection: 'row', justifyContent: 'center', gap: 26, marginVertical: 20 },
  controlWrap: { alignItems: 'center', width: 68 },
  controlCircle: { width: 50, height: 50, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  controlCircleActive: { backgroundColor: '#DDEBDD', borderColor: '#DDEBDD' },
  controlLabel: { color: 'rgba(255,255,255,0.68)', fontWeight: '700', fontSize: 11.5, marginTop: 6, textAlign: 'center' },
  recordingCard: { backgroundColor: '#F8F4EE', borderRadius: radius.md, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  recordingIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'center' },
  recordingTitle: { color: colors.ink, fontSize: 14.5, fontWeight: '800' },
  recordingSub: { color: colors.inkSoft, fontSize: 11.5, lineHeight: 16, marginTop: 3 },
  recordingBadge: { backgroundColor: '#E8EFE7', borderRadius: 100, paddingHorizontal: 9, paddingVertical: 5 },
  recordingBadgeText: { color: colors.sageDeep, fontSize: 10.5, fontWeight: '900' },
  keepAwakeCard: { marginTop: 10, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: 'rgba(221,235,221,0.10)', flexDirection: 'row', gap: 9, alignItems: 'center' },
  keepAwakeText: { flex: 1, color: 'rgba(255,255,255,0.64)', fontSize: 11.5, lineHeight: 16 },
  setupCard: { marginTop: 16, backgroundColor: '#fff', borderRadius: 24, padding: 18 },
  setupHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 16 },
  setupTitle: { color: colors.ink, fontWeight: '800', fontSize: 17 },
  setupSub: { color: colors.inkSoft, fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  closeBtn: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { color: colors.inkSoft, fontWeight: '800', fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.line, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 12, color: colors.ink, fontSize: 14, marginBottom: 13 },
  validation: { color: colors.error, fontSize: 11.5, marginTop: -7, marginBottom: 12 },
  noteBox: { backgroundColor: colors.sagePale, borderRadius: 14, padding: 12, flexDirection: 'row', gap: 9, alignItems: 'flex-start', marginBottom: 14 },
  noteText: { flex: 1, color: colors.sageDeep, fontSize: 11.5, lineHeight: 17 },
  saveBtn: { backgroundColor: colors.sageDeep, borderRadius: 100, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: '#fff', fontSize: 14.5, fontWeight: '800' },
});
