// ธีมสีและโทเค็นดีไซน์ — ตรงกับ nine-sync (เว็บ) ทุกค่า เพื่อความสอดคล้องข้ามแพลตฟอร์ม
export const colors = {
  bg: '#FFFFFF',
  page: '#F7F5F2',
  surface: '#FFFFFF',
  surfaceMuted: '#F9F7F3',

  ink: '#3F3A35',
  inkSoft: '#756D66',
  inkFaint: '#756B60',
  line: '#EEE9E3',

  sage: '#88A287',
  sageDeep: '#526B58',
  sageInk: '#55705B',
  sageSoft: '#EEF4EB',
  sagePale: '#F5F8F2',

  peach: '#F3A09A',
  peachInk: '#A9605C',
  peachSoft: '#FFF0EE',
  blush: '#F9D4D1',

  butter: '#F8D989',
  butterSoft: '#FFF5D8',
  cream: '#FFF9F2',
  warm: '#F6E8D4',

  white: '#FFFFFF',
  error: '#AD625D',
};

export const radius = {
  xl: 30,
  lg: 25,
  md: 20,
  sm: 14,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
};

export const fontFamily = {
  regular: 'GoogleSans-Regular',
  medium: 'GoogleSans-Medium',
};

// สีแท่งอารมณ์ในปฏิทิน — ค่าที่แก้ contrast/ระยะห่างสีแล้วจากเวอร์ชันเว็บ
export const MOOD = [
  null,
  { key: 'very_low', label: 'ไม่ไหวเลย', bg: '#E8EEE8', bar: '#9BA8CC' },
  { key: 'low', label: 'ไม่ค่อยดี', bg: '#F8E9E8', bar: '#D89A96' },
  { key: 'neutral', label: 'เรื่อย ๆ', bg: '#FFF3D9', bar: '#C9BFA6' },
  { key: 'good', label: 'ดีเลย', bg: '#FCE9CB', bar: '#E3A857' },
  { key: 'very_good', label: 'ดีมาก', bg: '#EAF3E6', bar: '#7E9C81' },
];
