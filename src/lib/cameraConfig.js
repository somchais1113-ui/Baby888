import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@nine/camera-config-v1';

export const DEFAULT_CAMERA_CONFIG = {
  name: 'ห้องน้อง',
  streamUrl: process.env.EXPO_PUBLIC_CAMERA_HLS_URL || '',
  recordingLabel: 'Mi Camera · MicroSD',
};

export async function loadCameraConfig() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CAMERA_CONFIG;
    return { ...DEFAULT_CAMERA_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CAMERA_CONFIG;
  }
}

export async function saveCameraConfig(config) {
  const normalized = {
    ...DEFAULT_CAMERA_CONFIG,
    ...config,
    name: (config.name || '').trim() || DEFAULT_CAMERA_CONFIG.name,
    streamUrl: (config.streamUrl || '').trim(),
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function videoSourceFromUrl(url) {
  const uri = (url || '').trim();
  if (!uri) return null;
  return {
    uri,
    ...(uri.toLowerCase().includes('.m3u8') ? { contentType: 'hls' } : {}),
    metadata: { title: 'NINE Baby Camera' },
  };
}
