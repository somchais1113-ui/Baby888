// นับรายการที่อีกฝ่าย (ไม่ใช่ตัวเอง) เพิ่ม/เปลี่ยนแปลง หลังจากเวลาที่เราดูล่าสุด (lastSeenAt)
// ใช้ทั้งสำหรับ badge เล็กบนแถบเมนู และแบนเนอร์สรุปในหน้า "การดูแล"
export function countUnseenCareChanges(data, myId, lastSeenAt) {
  if (!lastSeenAt) return 0
  const ts = new Date(lastSeenAt).getTime()
  let count = 0
  ;(data.shoppingItems || []).forEach(i => {
    if (i.bought_at && i.bought_by && i.bought_by !== myId && new Date(i.bought_at).getTime() > ts) count++
  })
  ;(data.appointments || []).forEach(a => {
    if (a.created_by && a.created_by !== myId && new Date(a.created_at).getTime() > ts) count++
  })
  ;(data.doctorQuestions || []).forEach(q => {
    if (q.created_by && q.created_by !== myId && new Date(q.created_at).getTime() > ts) count++
  })
  ;(data.documents || []).forEach(d => {
    if (d.created_by && d.created_by !== myId && new Date(d.created_at).getTime() > ts) count++
  })
  return count
}
