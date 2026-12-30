import { supabase, isSupabaseConfigured } from './supabase'

const LOCAL_STORAGE_KEY = 'khecharahuta_trophy_2027_players_v1'
const LOCAL_ADMIN_SESSION_KEY = 'khecharahuta_trophy_2027_admin_session'

function readLocalPlayers() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalPlayers(list) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list))
}

function generateLocalRegCode(existing) {
  const maxNum = existing.reduce((max, item) => {
    const match = String(item.reg_code || '').match(/(\d+)$/)
    const num = match ? parseInt(match[1], 10) : 0
    return Math.max(max, num)
  }, 0)
  return `KT27-${String(maxNum + 1).padStart(3, '0')}`
}

async function uploadToBucket(bucket, dataUrl, fileNamePrefix) {
  if (!dataUrl || !supabase) return ''
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  const path = `${fileNamePrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: 'image/jpeg',
    upsert: false,
  })
  if (error) throw error
  if (bucket === 'player-photos') {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  }
  return path
}

/**
 * ಸಾರ್ವಜನಿಕವಾಗಿ ತೋರಿಸುವ ಆಟಗಾರರ ಪಟ್ಟಿ (ಫೋನ್, UTR ಮತ್ತು ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಇಲ್ಲದೆ)
 */
export async function fetchPublicPlayers() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('public_players')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }

  return readLocalPlayers()
    .filter((p) => p.status === 'pending' || p.status === 'approved')
    .map((p) => ({
      id: p.id,
      reg_code: p.reg_code,
      full_name: p.full_name,
      age: p.age,
      village: p.village,
      category: p.category,
      position: p.position,
      experience: p.experience,
      jersey_size: p.jersey_size,
      jersey_name: p.jersey_name,
      photo_url: p.photo_url,
      status: p.status,
      created_at: p.created_at,
    }))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

/**
 * ಹೊಸ ಆಟಗಾರರ ನೋಂದಣಿ ಸಲ್ಲಿಸುವಿಕೆ
 */
export async function submitPlayerRegistration(payload) {
  const cleanUtr = String(payload.utr_number || '').trim()

  if (isSupabaseConfigured && supabase) {
    // 1. ಫೋಟೋ ಮತ್ತು ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್
    let photoUrl = ''
    let paymentPath = ''

    if (payload.photoDataUrl) {
      photoUrl = await uploadToBucket('player-photos', payload.photoDataUrl, 'player')
    }
    if (payload.paymentScreenshotDataUrl) {
      paymentPath = await uploadToBucket(
        'payment-proofs',
        payload.paymentScreenshotDataUrl,
        'payment'
      )
    }

    // 2. ನೋಂದಣಿ ಸಂಖ್ಯೆ (KT27-001...)
    const { data: regCodeData, error: regCodeError } = await supabase.rpc('next_reg_code')
    const regCode =
      !regCodeError && regCodeData
        ? regCodeData
        : `KT27-${String(Math.floor(100 + Math.random() * 900))}`

    const record = {
      reg_code: regCode,
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      age: Number(payload.age),
      village: payload.village.trim(),
      category: payload.category,
      position: payload.position,
      experience: payload.experience,
      jersey_size: payload.jersey_size,
      jersey_name: (payload.jersey_name || '').trim(),
      notes: (payload.notes || '').trim(),
      photo_url: photoUrl,
      utr_number: cleanUtr,
      payment_screenshot_url: paymentPath,
      status: 'pending',
      accepted_rules: true,
    }

    const { error } = await supabase.from('players').insert(record)
    if (error) {
      if (error.code === '23505') {
        throw new Error('ಈ UTR / ಟ್ರಾನ್ಸಾಕ್ಷನ್ ಸಂಖ್ಯೆಯನ್ನು ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.')
      }
      throw new Error(error.message || 'ನೋಂದಣಿ ಸಲ್ಲಿಸುವಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ.')
    }
    return {
      ...record,
      id: regCode,
      photo_url: photoUrl || payload.photoDataUrl || '',
      created_at: new Date().toISOString(),
    }
  }

  // ಸ್ಥಳೀಯ ಡೆಮೋ ಮೋಡ್ (Supabase ಜೋಡಿಸುವ ಮೊದಲು ಪರೀಕ್ಷೆಗೆ)
  const existing = readLocalPlayers()
  const duplicateUtr = existing.some(
    (item) => String(item.utr_number || '').trim().toLowerCase() === cleanUtr.toLowerCase()
  )
  if (duplicateUtr) {
    throw new Error('ಈ UTR / ಟ್ರಾನ್ಸಾಕ್ಷನ್ ಸಂಖ್ಯೆಯನ್ನು ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.')
  }

  const newPlayer = {
    id: crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}`,
    reg_code: generateLocalRegCode(existing),
    full_name: payload.full_name.trim(),
    phone: payload.phone.trim(),
    age: Number(payload.age),
    village: payload.village.trim(),
    category: payload.category,
    position: payload.position,
    experience: payload.experience,
    jersey_size: payload.jersey_size,
    jersey_name: (payload.jersey_name || '').trim(),
    notes: (payload.notes || '').trim(),
    photo_url: payload.photoDataUrl || '',
    utr_number: cleanUtr,
    payment_screenshot_url: payload.paymentScreenshotDataUrl || '',
    status: 'pending',
    accepted_rules: true,
    created_at: new Date().toISOString(),
  }

  writeLocalPlayers([newPlayer, ...existing])
  return newPlayer
}

/**
 * ಸಂಘಟಕರ (Admin) ದೃಢೀಕರಣ
 */
export async function checkAdminSession() {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession()
    return Boolean(data?.session)
  }
  return sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY) === 'true'
}

export async function getAdminEmail() {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession()
    return data?.session?.user?.email || ''
  }
  return ''
}

export async function loginAdmin({ email, password, demoPasscode }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) {
      throw new Error('ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ.')
    }
    return data.session
  }

  if (password === demoPasscode) {
    sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, 'true')
    return { demo: true }
  }
  throw new Error('ತಪ್ಪಾದ ಸಂಘಟಕರ ಪಾಸ್‌ವರ್ಡ್.')
}

export async function logoutAdmin() {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut()
  }
  sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY)
}

/**
 * ಸಂಘಟಕರ ಪೂರ್ಣ ಆಟಗಾರರ ಪಟ್ಟಿ
 */
export async function fetchAllPlayersAdmin() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('players')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  }
  return readLocalPlayers().sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

/**
 * ಖಾಸಗಿ ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗೆ ತಾತ್ಕಾಲಿಕ Signed URL ಪಡೆಯಲು
 */
export async function getPaymentProofUrl(pathOrDataUrl) {
  if (!pathOrDataUrl) return ''
  if (pathOrDataUrl.startsWith('data:') || pathOrDataUrl.startsWith('http')) {
    return pathOrDataUrl
  }
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.storage
      .from('payment-proofs')
      .createSignedUrl(pathOrDataUrl, 300)
    if (!error && data?.signedUrl) return data.signedUrl
  }
  return ''
}

export async function updatePlayerStatus(playerId, status) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('players')
      .update({ status })
      .eq('id', playerId)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const list = readLocalPlayers()
  const updated = list.map((p) => (p.id === playerId ? { ...p, status } : p))
  writeLocalPlayers(updated)
  return updated.find((p) => p.id === playerId)
}

export async function deletePlayerRecord(playerId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('players').delete().eq('id', playerId)
    if (error) throw error
    return true
  }
  const list = readLocalPlayers().filter((p) => p.id !== playerId)
  writeLocalPlayers(list)
  return true
}

/**
 * ಸುರಕ್ಷಿತ Soft-Delete: ಆಟಗಾರರನ್ನು ಡೇಟಾಬೇಸ್‌ನಿಂದ ಶಾಶ್ವತವಾಗಿ ಅಳಿಸದೆ
 * ಕಾರಣ ಮತ್ತು ದಿನಾಂಕದೊಂದಿಗೆ "ಅಳಿಸಿದ ಆಟಗಾರರು" ಪಟ್ಟಿಯಲ್ಲಿ ಬ್ಯಾಕಪ್ ಇಡುತ್ತದೆ.
 */
export async function softDeletePlayer(playerId, reason = '') {
  const payload = {
    status: 'deleted',
    deleted_at: new Date().toISOString(),
    deleted_reason: String(reason || '').trim(),
  }
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('players')
      .update(payload)
      .eq('id', playerId)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const list = readLocalPlayers()
  const updated = list.map((p) => (p.id === playerId ? { ...p, ...payload } : p))
  writeLocalPlayers(updated)
  return updated.find((p) => p.id === playerId)
}

/**
 * ತಪ್ಪಾಗಿ ಅಳಿಸಿದ ಆಟಗಾರರನ್ನು ಮತ್ತೆ ನೋಂದಣಿ ಪಟ್ಟಿಗೆ ಮರುಸ್ಥಾಪಿಸಲು (Restore)
 */
export async function restorePlayerRecord(playerId) {
  const payload = {
    status: 'pending',
    deleted_at: null,
    deleted_reason: '',
  }
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('players')
      .update(payload)
      .eq('id', playerId)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const list = readLocalPlayers()
  const updated = list.map((p) => (p.id === playerId ? { ...p, ...payload } : p))
  writeLocalPlayers(updated)
  return updated.find((p) => p.id === playerId)
}

/**
 * ಸಂಘಟಕರು ಆಟಗಾರರ ಭಾವಚಿತ್ರವನ್ನು (ಫೋಟೋ) ಸುರಕ್ಷಿತವಾಗಿ ಬದಲಾಯಿಸಲು
 */
export async function updatePlayerPhoto(playerId, photoDataUrl) {
  if (!photoDataUrl) throw new Error('Photo is required')
  if (isSupabaseConfigured && supabase) {
    const photoUrl = await uploadToBucket('player-photos', photoDataUrl, 'player')
    const { data, error } = await supabase
      .from('players')
      .update({ photo_url: photoUrl })
      .eq('id', playerId)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const list = readLocalPlayers()
  const updated = list.map((p) => (p.id === playerId ? { ...p, photo_url: photoDataUrl } : p))
  writeLocalPlayers(updated)
  return updated.find((p) => p.id === playerId)
}
