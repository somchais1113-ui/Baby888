import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabaseClient'

// รวม session + profile + สถานะการจับคู่ไว้ที่เดียว ให้ทุกหน้าจอเรียกใช้ผ่าน hook นี้
export function useCoupleSession() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (!error) setProfile(data)
    return data
  }, [])

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      if (data.session) loadProfile(data.session.user.id).finally(() => setLoading(false))
      else setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess)
      if (sess) loadProfile(sess.user.id)
      else setProfile(null)
    })
    return () => { active = false; sub.subscription.unsubscribe() }
  }, [loadProfile])

  return { session, profile, loading, refreshProfile: () => session && loadProfile(session.user.id) }
}
