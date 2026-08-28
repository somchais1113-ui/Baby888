import { Svg, Rect, Path, Circle } from 'react-native-svg';
import { MOOD as MOOD_META } from '../theme';

// องค์ประกอบใบหน้าแต่ละระดับ แปลงมาจากเวอร์ชันเว็บ (SVG path เดิมทุกเส้น)
const FACES = {
  very_low: [
    { t: 'path', d: 'M25,34 L39,40', sw: 4 },
    { t: 'path', d: 'M75,34 L61,40', sw: 4 },
    { t: 'path', d: 'M26,50 Q34,45 42,50', sw: 4, fill: 'none' },
    { t: 'path', d: 'M58,50 Q66,45 74,50', sw: 4, fill: 'none' },
    { t: 'path', d: 'M29,69 Q50,53 71,69', sw: 4.5, fill: 'none' },
  ],
  low: [
    { t: 'path', d: 'M26,33 L38,37', sw: 4 },
    { t: 'path', d: 'M74,33 L62,37', sw: 4 },
    { t: 'circle', cx: 34, cy: 49, r: 4.2, filled: true },
    { t: 'circle', cx: 66, cy: 49, r: 4.2, filled: true },
    { t: 'path', d: 'M32,64 Q50,58 68,64', sw: 4.5, fill: 'none' },
  ],
  neutral: [
    { t: 'circle', cx: 34, cy: 48, r: 4.2, filled: true },
    { t: 'circle', cx: 66, cy: 48, r: 4.2, filled: true },
    { t: 'path', d: 'M34,60 L66,60', sw: 4.5 },
  ],
  good: [
    { t: 'path', d: 'M28,34 L40,31', sw: 4 },
    { t: 'path', d: 'M72,34 L60,31', sw: 4 },
    { t: 'circle', cx: 34, cy: 48, r: 4.2, filled: true },
    { t: 'circle', cx: 66, cy: 48, r: 4.2, filled: true },
    { t: 'path', d: 'M31,58 Q50,70 69,58', sw: 4.5, fill: 'none' },
  ],
  very_good: [
    { t: 'path', d: 'M27,30 L40,25', sw: 4 },
    { t: 'path', d: 'M73,30 L60,25', sw: 4 },
    { t: 'path', d: 'M26,48 Q34,40 42,48', sw: 4, fill: 'none' },
    { t: 'path', d: 'M58,48 Q66,40 74,48', sw: 4, fill: 'none' },
    { t: 'path', d: 'M25,56 Q50,80 75,56', sw: 4.5, fill: 'none' },
  ],
};

export const MOOD = MOOD_META;

export function MoodFace({ level, size = 40 }) {
  if (!level || !MOOD[level]) {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Rect x="8" y="8" width="84" height="84" rx="30" fill="#F1EBE0" stroke="#E6DED5" strokeWidth="2" strokeDasharray="6 6" />
      </Svg>
    );
  }
  const m = MOOD[level];
  const elements = FACES[m.key] || [];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x="8" y="8" width="84" height="84" rx="30" fill={m.bg} />
      {elements.map((el, i) =>
        el.t === 'circle' ? (
          <Circle key={i} cx={el.cx} cy={el.cy} r={el.r} fill="#443F3A" />
        ) : (
          <Path
            key={i}
            d={el.d}
            stroke="#443F3A"
            strokeWidth={el.sw}
            strokeLinecap="round"
            fill={el.fill || 'none'}
          />
        )
      )}
    </Svg>
  );
}
