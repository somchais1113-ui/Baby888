import Svg, { Path, Circle, Rect } from 'react-native-svg';

// โครงสร้างเดียวกับชุดไอคอนบนเว็บ (Icon.jsx) แปลง JSX fragment เป็น array of shape descriptors
// เพราะ react-native-svg ไม่รองรับ dangerouslySetInnerHTML และการ inherit attribute แบบ DOM SVG
const ICONS = {
  sun: [
    { t: 'circle', cx: 12, cy: 12, r: 3.25 },
    { t: 'path', d: 'M12 2.75v1.7M12 19.55v1.7M2.75 12h1.7M19.55 12h1.7M5.46 5.46l1.2 1.2M17.34 17.34l1.2 1.2M18.54 5.46l-1.2 1.2M6.66 17.34l-1.2 1.2' },
  ],
  calendar: [
    { t: 'rect', x: 4, y: 5.25, width: 16, height: 14.25, rx: 3 },
    { t: 'path', d: 'M8 3.5v3M16 3.5v3M4 9.25h16' },
    { t: 'path', d: 'M8 13h2M14 13h2M8 16.5h2' },
  ],
  heart: [
    { t: 'path', d: 'M20.2 8.9c0 5.1-8.2 10-8.2 10s-8.2-4.9-8.2-10A4.55 4.55 0 0 1 12 6.1a4.55 4.55 0 0 1 8.2 2.8Z' },
  ],
  shield: [
    { t: 'path', d: 'M12 3.25 19 6v5.45c0 4.05-2.55 7.45-7 9.3-4.45-1.85-7-5.25-7-9.3V6l7-2.75Z' },
    { t: 'path', d: 'm9.1 12 1.85 1.85 4-4' },
  ],
  user: [
    { t: 'circle', cx: 12, cy: 8.25, r: 3.15 },
    { t: 'path', d: 'M5.4 20c.55-3.45 3-5.6 6.6-5.6s6.05 2.15 6.6 5.6' },
  ],
  chevronLeft: [{ t: 'path', d: 'm14.5 6-6 6 6 6' }],
  chevronRight: [{ t: 'path', d: 'm9.5 6 6 6-6 6' }],
  arrowRight: [
    { t: 'path', d: 'M5 12h14' },
    { t: 'path', d: 'm14 7 5 5-5 5' },
  ],
  hospital: [
    { t: 'rect', x: 4, y: 4.5, width: 16, height: 15, rx: 3 },
    { t: 'path', d: 'M12 7.3v5.4M9.3 10h5.4M8 19.5v-3.4h8v3.4' },
  ],
  question: [
    { t: 'circle', cx: 12, cy: 12, r: 8.25 },
    { t: 'path', d: 'M9.6 9.3a2.55 2.55 0 0 1 4.85 1.1c0 1.7-1.35 2.15-2.15 2.8-.45.38-.6.72-.6 1.3' },
    { t: 'circle', cx: 11.7, cy: 17, r: 0.55, filled: true },
  ],
  document: [
    { t: 'path', d: 'M7 3.5h7l3 3v14H7z' },
    { t: 'path', d: 'M14 3.5V7h3M9.5 11h5M9.5 14h5M9.5 17h3.5' },
  ],
  bag: [
    { t: 'path', d: 'M5.2 8h13.6l-1 11.5H6.2L5.2 8Z' },
    { t: 'path', d: 'M9 8V6.5a3 3 0 0 1 6 0V8' },
  ],
  route: [
    { t: 'circle', cx: 6, cy: 6, r: 2 },
    { t: 'circle', cx: 18, cy: 18, r: 2 },
    { t: 'path', d: 'M7.7 7.1c3 1.4 5 1.75 5 4.1 0 2.35-2.15 2.7-4 3.55-1.25.58-1.55 1.5-.7 2.6 1 1.3 3.3 1.15 5.2.55' },
    { t: 'path', d: 'm15.2 5.3 2-2 2 2' },
  ],
  clock: [
    { t: 'circle', cx: 12, cy: 12, r: 8.25 },
    { t: 'path', d: 'M12 7.5v5l3.2 1.8' },
  ],
  check: [{ t: 'path', d: 'm6.7 12.2 3.25 3.25 7.4-7.4' }],
  plus: [{ t: 'path', d: 'M12 5v14M5 12h14' }],
  leaf: [
    { t: 'path', d: 'M19 5.2C13.7 5 8.2 6.8 6.2 12c-1.4 3.7.5 6.7 3.7 6.7 5.6 0 8-6.1 9.1-13.5Z' },
    { t: 'path', d: 'M7 17c2-3.55 5.15-6.1 9.3-8' },
  ],
  camera: [
    { t: 'rect', x: 3.5, y: 7, width: 17, height: 11.5, rx: 3 },
    { t: 'path', d: 'M8 7l1.4-2h5.2L16 7' },
    { t: 'circle', cx: 12, cy: 12.7, r: 3.1 },
  ],
  cameraOff: [
    { t: 'path', d: 'M5.4 7.6A3 3 0 0 0 3.5 10v5.5a3 3 0 0 0 3 3h9.2' },
    { t: 'path', d: 'M8.2 7h7.3a3 3 0 0 1 3 3v5.5c0 .55-.15 1.06-.4 1.5M8 7l1.4-2h5.2L16 7M4 4l16 16' },
  ],
  settings: [
    { t: 'circle', cx: 12, cy: 12, r: 2.8 },
    { t: 'path', d: 'M19.2 13.3a7.4 7.4 0 0 0 0-2.6l2-1.55-2-3.45-2.45 1A7.3 7.3 0 0 0 14.5 5.4L14.15 2.8h-4.3L9.5 5.4A7.3 7.3 0 0 0 7.25 6.7l-2.45-1-2 3.45 2 1.55a7.4 7.4 0 0 0 0 2.6l-2 1.55 2 3.45 2.45-1A7.3 7.3 0 0 0 9.5 18.6l.35 2.6h4.3l.35-2.6a7.3 7.3 0 0 0 2.25-1.3l2.45 1 2-3.45-2-1.55Z' },
  ],
  volume: [
    { t: 'path', d: 'M5 10h3l4-3.5v11L8 14H5zM15.2 9a4.5 4.5 0 0 1 0 6M17.6 6.8a7.6 7.6 0 0 1 0 10.4' },
  ],
  volumeOff: [
    { t: 'path', d: 'M5 10h3l4-3.5v11L8 14H5zM15.5 10l4 4M19.5 10l-4 4' },
  ],
  fullscreen: [
    { t: 'path', d: 'M8.5 4H4v4.5M15.5 4H20v4.5M8.5 20H4v-4.5M15.5 20H20v-4.5' },
  ],
  refresh: [
    { t: 'path', d: 'M19 8V4l-2 2a7.5 7.5 0 1 0 1.2 10.3M19 4h-4' },
  ],
  record: [
    { t: 'circle', cx: 12, cy: 12, r: 7.5 },
    { t: 'circle', cx: 12, cy: 12, r: 3.2, filled: true },
  ],
  info: [
    { t: 'circle', cx: 12, cy: 12, r: 8.2 },
    { t: 'path', d: 'M12 10.5v5M12 7.5h.01' },
  ],
  close: [
    { t: 'path', d: 'M6.5 6.5l11 11M17.5 6.5l-11 11' },
  ],
  sparkle: [
    { t: 'path', d: 'M12 3.5c.55 3.25 2.25 5 5.5 5.5-3.25.55-4.95 2.25-5.5 5.5-.55-3.25-2.25-4.95-5.5-5.5 3.25-.5 4.95-2.25 5.5-5.5Z' },
    { t: 'path', d: 'M18.5 15.5c.25 1.5 1 2.25 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.25 2.25-1 2.5-2.5Z' },
  ],
};

export default function Icon({ name, size = 22, strokeWidth = 1.8, color = '#3F3A35' }) {
  const shapes = ICONS[name] || ICONS.heart;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {shapes.map((s, i) => {
        if (s.t === 'circle') {
          return s.filled ? (
            <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={color} stroke="none" />
          ) : (
            <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="none" stroke={color} strokeWidth={strokeWidth} />
          );
        }
        if (s.t === 'rect') {
          return (
            <Rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx}
              fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
          );
        }
        return (
          <Path key={i} d={s.d} fill="none" stroke={color} strokeWidth={strokeWidth}
            strokeLinecap="round" strokeLinejoin="round" />
        );
      })}
    </Svg>
  );
}
