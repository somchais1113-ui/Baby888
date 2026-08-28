export const ANC_VISITS = [
  { n: 1, window: 'ก่อน 12 สัปดาห์', purpose: 'ยืนยันการตั้งครรภ์ ซักประวัติ ตรวจเลือดเบื้องต้น' },
  { n: 2, window: '12–16 สัปดาห์', purpose: 'ติดตามพัฒนาการ ตรวจคัดกรองที่เกี่ยวข้อง' },
  { n: 3, window: '18–20 สัปดาห์', purpose: 'อัลตราซาวด์ดูโครงสร้าง' },
  { n: 4, window: '22–24 สัปดาห์', purpose: 'ติดตามการเจริญเติบโต' },
  { n: 5, window: '26–28 สัปดาห์', purpose: 'ตรวจคัดกรองเบาหวานขณะตั้งครรภ์ (ตามดุลยพินิจแพทย์)' },
  { n: 6, window: '30–32 สัปดาห์', purpose: 'ติดตามท่าของทารกและการเจริญเติบโต' },
  { n: 7, window: '34–36 สัปดาห์', purpose: 'เตรียมความพร้อมก่อนคลอด' },
  { n: 8, window: '37 สัปดาห์ขึ้นไป', purpose: 'ติดตามใกล้คลอด นัดถี่ขึ้นตามดุลยพินิจแพทย์' },
]

export const HOSPITAL_SLOTS = [
  { key: 'rights', label: 'โรงพยาบาลตามสิทธิ' },
  { key: 'anc', label: 'โรงพยาบาลที่ฝากครรภ์' },
  { key: 'delivery', label: 'โรงพยาบาลที่วางแผนคลอด' },
]

export const BENEFIT_OPTIONS = [
  { id: 'sso33', label: 'ประกันสังคม ม.33' },
  { id: 'sso39', label: 'ประกันสังคม ม.39' },
  { id: 'uc', label: 'บัตรทอง (UC)' },
  { id: 'civil', label: 'สวัสดิการข้าราชการ' },
  { id: 'employer', label: 'สวัสดิการนายจ้าง' },
  { id: 'private', label: 'ประกันสุขภาพเอกชน' },
  { id: 'selfpay', label: 'จ่ายเอง' },
  { id: 'unsure', label: 'ยังไม่แน่ใจ' },
]

export const BENEFIT_ITEMS = [
  { id: 'anc', label: 'ฝากครรภ์' },
  { id: 'birth', label: 'คลอดบุตร' },
  { id: 'child', label: 'เงินสงเคราะห์บุตร' },
]
