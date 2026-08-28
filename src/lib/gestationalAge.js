export const THAI_MONTHS = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"]
export const THAI_WD = ["อา","จ","อ","พ","พฤ","ศ","ส"]

export function pad(n) { return n < 10 ? '0' + n : '' + n }

export function dateKey(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function addDays(d, n) {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function daysBetween(a, b) {
  const x = new Date(a); x.setHours(0,0,0,0)
  const y = new Date(b); y.setHours(0,0,0,0)
  return Math.round((y - x) / 86400000)
}

// อายุครรภ์จากวันแรกของประจำเดือนครั้งสุดท้าย (LMP)
export function gaFromLmp(lmpDate, onDate = new Date()) {
  const days = Math.max(0, daysBetween(lmpDate, onDate))
  return { days, weeks: Math.floor(days / 7), rem: days % 7 }
}

// อายุครรภ์ย้อนกลับจากกำหนดคลอด (EDD = LMP + 280 วัน)
export function lmpFromEdd(eddDate) {
  return addDays(eddDate, -280)
}

export function trimesterOf(weeks) {
  return weeks < 13 ? 1 : (weeks < 27 ? 2 : 3)
}

export function formatThaiDate(d) {
  const dt = new Date(d)
  return dt.getDate() + ' ' + THAI_MONTHS[dt.getMonth()] + ' ' + (dt.getFullYear() + 543)
}

export function formatThaiDateShort(d) {
  const dt = new Date(d)
  return dt.getDate() + ' ' + THAI_MONTHS[dt.getMonth()].slice(0, 3) + '.'
}

export function relTime(d) {
  const diffMs = new Date() - new Date(d)
  const diffH = Math.floor(diffMs / 3600000)
  if (diffH < 1) return 'เมื่อสักครู่'
  if (diffH < 24) return `${diffH} ชม.ที่แล้ว`
  const diffD = Math.floor(diffH / 24)
  if (diffD === 1) return 'เมื่อวาน'
  if (diffD < 7) return `${diffD} วันที่แล้ว`
  return formatThaiDateShort(d)
}
