import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabaseClient'

export function useCoupleData(coupleId, userId) {
  const [pregnancy, setPregnancy] = useState(null)
  const [members, setMembers] = useState([])
  const [moodLogs, setMoodLogs] = useState([])
  const [appointments, setAppointments] = useState([])
  const [shoppingItems, setShoppingItems] = useState([])
  const [doctorQuestions, setDoctorQuestions] = useState([])
  const [hospitalLinks, setHospitalLinks] = useState([])
  const [documents, setDocuments] = useState([])
  const [benefitSelection, setBenefitSelection] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!coupleId) return
    const [pregRes, membersRes, moodRes, apptRes, shopRes, qRes, hospRes, docRes, benRes] = await Promise.all([
      supabase.from('pregnancy_profile').select('*').eq('couple_id', coupleId).maybeSingle(),
      supabase.from('profiles').select('*').eq('couple_id', coupleId),
      supabase.from('mood_logs').select('*').eq('couple_id', coupleId).order('log_date', { ascending: false }),
      supabase.from('appointments').select('*').eq('couple_id', coupleId).order('appt_date', { ascending: true }),
      supabase.from('shopping_items').select('*').eq('couple_id', coupleId).order('created_at', { ascending: true }),
      supabase.from('doctor_questions').select('*').eq('couple_id', coupleId).order('created_at', { ascending: true }),
      supabase.from('hospital_links').select('*').eq('couple_id', coupleId),
      supabase.from('documents').select('*').eq('couple_id', coupleId).order('created_at', { ascending: false }),
      supabase.from('benefit_selections').select('*').eq('couple_id', coupleId).maybeSingle(),
    ])
    setPregnancy(pregRes.data || null)
    setMembers(membersRes.data || [])
    setMoodLogs(moodRes.data || [])
    setAppointments(apptRes.data || [])
    setShoppingItems(shopRes.data || [])
    setDoctorQuestions(qRes.data || [])
    setHospitalLinks(hospRes.data || [])
    setDocuments(docRes.data || [])
    setBenefitSelection(benRes.data || null)
    setLoading(false)
  }, [coupleId])

  useEffect(() => { refresh() }, [refresh])

  // Realtime: อีกฝ่ายบันทึกอะไรมา ให้ฝั่งนี้เห็นทันทีโดยไม่ต้องรีเฟรชเอง
  useEffect(() => {
    if (!coupleId) return
    const channel = supabase
      .channel('couple-' + coupleId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mood_logs', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pregnancy_profile', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shopping_items', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'doctor_questions', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hospital_links', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'benefit_selections', filter: `couple_id=eq.${coupleId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: `couple_id=eq.${coupleId}` }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [coupleId, refresh])

  const partner = members.find(m => m.id !== userId) || null
  const me = members.find(m => m.id === userId) || null

  return {
    pregnancy, members, me, partner, moodLogs, appointments, shoppingItems,
    doctorQuestions, hospitalLinks, documents, benefitSelection,
    loading, refresh,
  }
}
