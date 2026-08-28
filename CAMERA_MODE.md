# NINE Camera Mode — Mi Camera

Camera Mode ถูกเพิ่มเป็นหน้าจอแยกจาก Bottom Tabs เพื่อให้พื้นที่ดูภาพใหญ่และไม่ทำให้เมนูหลักแน่นเกินไป

## สิ่งที่ทำแล้ว

- การ์ด “ดูลูก” บนหน้า วันนี้
- Camera Mode แบบเต็มหน้า
- HLS playback ด้วย `expo-video`
- Keep Screen Awake ระหว่างอยู่ใน Camera Mode
- เปิด/ปิดเสียง
- reconnect stream
- native fullscreen
- เก็บ Camera Name + Stream URL แบบ local-only ด้วย AsyncStorage
- แสดงสถานะ LIVE / loading / error
- ไม่อัปโหลดหรือบันทึกวิดีโอลง Supabase

## วิธีเชื่อม Mi Camera

กล้อง Xiaomi หลายรุ่นไม่ได้เปิด RTSP/ONVIF โดยตรง จึงควรใช้ local bridge ที่บ้าน แล้วให้ bridge ปล่อย HLS URL เช่น:

```
Mi Camera -> Xiaomi P2P -> local bridge/go2rtc -> HLS -> NINE Camera Mode
```

จากนั้นเปิด NINE > วันนี้ > ดูลูก > ตั้งค่า แล้วใส่ URL เช่น:

```
https://camera-bridge.example/live/baby.m3u8
```

หรือกำหนดตอน build ด้วย environment variable:

```
EXPO_PUBLIC_CAMERA_HLS_URL=https://camera-bridge.example/live/baby.m3u8
```

> แนะนำ HTTPS โดยเฉพาะถ้าจะดูจากนอกบ้าน อย่า expose go2rtc/bridge โดยไม่มี authentication ไปยัง public internet

## การบันทึก 24/7

ให้ Mi Camera / MicroSD บันทึกตามเดิม NINE ทำหน้าที่เป็น Viewer เท่านั้น เพื่อลด storage, bandwidth และ privacy risk

## ขั้นต่อไป

เมื่อระบุรุ่น Mi Camera ได้แล้ว สามารถเลือก bridge ที่ตรงรุ่น และต่อยอด low-latency WebRTC, two-way audio, PiP และ event/cry detection ได้โดยไม่ต้องรื้อ UX ของ Camera Mode
