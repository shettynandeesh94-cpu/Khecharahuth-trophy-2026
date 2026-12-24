import { useEffect, useMemo, useState } from 'react'
import {
  X,
  Lock,
  LogOut,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trash2,
  Download,
  Printer,
  Search,
  Eye,
  Database,
  RefreshCw,
  Gavel,
  ChevronLeft,
  ChevronRight,
  IdCard,
} from 'lucide-react'
import {
  TOURNAMENT,
  STATUS_META,
  PLAYER_CATEGORIES,
  PLAYING_POSITIONS,
  getCategoryLabel,
  getPositionLabel,
  getStatusLabel,
} from '../config'
import { useLang } from '../context/LanguageContext'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  checkAdminSession,
  getAdminEmail,
  loginAdmin,
  logoutAdmin,
  fetchAllPlayersAdmin,
  updatePlayerStatus,
  deletePlayerRecord,
  getPaymentProofUrl,
} from '../lib/storage'
import {
  exportPlayersToCSV,
  formatKannadaDateTime,
  downloadAuctionCardPNG,
} from '../lib/utils'

export default function AdminPanel({ open, onClose, onPlayersChanged }) {
  const { lang, tr } = useLang()
  const [authenticated, setAuthenticated] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [positionFilter, setPositionFilter] = useState('all')
  const [proofPreviewUrl, setProofPreviewUrl] = useState('')
  const [proofPreviewPlayer, setProofPreviewPlayer] = useState(null)
  const [actionBusyId, setActionBusyId] = useState('')
  const [auctionIndex, setAuctionIndex] = useState(null)
  const [downloadingCard, setDownloadingCard] = useState(false)

  const loadPlayers = async () => {
    setLoading(true)
    try {
      const rows = await fetchAllPlayersAdmin()
      setPlayers(rows)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return
    let mounted = true
    ;(async () => {
      setCheckingAuth(true)
      const ok = await checkAdminSession()
      const currentEmail = ok ? await getAdminEmail() : ''
      if (!mounted) return
      setAuthenticated(ok)
      setAdminEmail(currentEmail)
      setCheckingAuth(false)
      if (ok) {
        loadPlayers()
      }
    })()
    return () => {
      mounted = false
    }
  }, [open])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return players.filter((p) => {
      const matchQ =
        !q ||
        String(p.full_name || '').toLowerCase().includes(q) ||
        String(p.phone || '').includes(q) ||
        String(p.reg_code || '').toLowerCase().includes(q) ||
        String(p.utr_number || '').toLowerCase().includes(q) ||
        String(p.village || '').toLowerCase().includes(q)
      const matchStatus = statusFilter === 'all' || p.status === statusFilter
      const matchPos = positionFilter === 'all' || p.position === positionFilter
      return matchQ && matchStatus && matchPos
    })
  }, [players, search, statusFilter, positionFilter])

  const stats = useMemo(() => {
    const pending = players.filter((p) => p.status === 'pending').length
    const approved = players.filter((p) => p.status === 'approved').length
    const refunded = players.filter((p) => p.status === 'refunded').length
    const totalCollection =
      players.filter((p) => p.status === 'approved' || p.status === 'pending').length *
      TOURNAMENT.feeAmount
    return { total: players.length, pending, approved, refunded, totalCollection }
  }, [players])

  // Keyboard navigation inside live auction card projector view
  useEffect(() => {
    if (auctionIndex === null) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAuctionIndex(null)
      if (e.key === 'ArrowRight') {
        setAuctionIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length))
      }
      if (e.key === 'ArrowLeft') {
        setAuctionIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [auctionIndex, filtered.length])

  if (!open) return null

  const activeAuctionPlayer =
    auctionIndex !== null && filtered[auctionIndex] ? filtered[auctionIndex] : null

  const handleDownloadAuctionCard = async () => {
    if (!activeAuctionPlayer) return
    setDownloadingCard(true)
    try {
      await downloadAuctionCardPNG(activeAuctionPlayer, TOURNAMENT, lang)
    } finally {
      setDownloadingCard(false)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoggingIn(true)
    setLoginError('')
    try {
      await loginAdmin({
        email,
        password,
        demoPasscode: TOURNAMENT.demoAdminPasscode,
      })
      setAuthenticated(true)
      setAdminEmail(await getAdminEmail())
      setPassword('')
      await loadPlayers()
    } catch (err) {
      setLoginError(
        err.message || tr('ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ.', 'Login failed. Please check credentials.')
      )
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    await logoutAdmin()
    setAuthenticated(false)
    setAdminEmail('')
    setPlayers([])
  }

  const handleStatusChange = async (playerId, newStatus) => {
    setActionBusyId(playerId)
    try {
      await updatePlayerStatus(playerId, newStatus)
      await loadPlayers()
      onPlayersChanged?.()
    } finally {
      setActionBusyId('')
    }
  }

  const handleDelete = async (player) => {
    const msg =
      lang === 'en'
        ? `Are you sure you want to delete "${player.full_name}" (${player.reg_code})?`
        : `"${player.full_name}" (${player.reg_code}) ಅವರ ನೋಂದಣಿಯನ್ನು ಖಚಿತವಾಗಿ ಅಳಿಸಬೇಕೇ?`
    if (!window.confirm(msg)) return
    setActionBusyId(player.id)
    try {
      await deletePlayerRecord(player.id)
      await loadPlayers()
      onPlayersChanged?.()
    } finally {
      setActionBusyId('')
    }
  }

  const openProof = async (player) => {
    const url = await getPaymentProofUrl(player.payment_screenshot_url)
    setProofPreviewPlayer(player)
    setProofPreviewUrl(url)
  }

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-6xl max-h-[94vh] flex flex-col glass-gold rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#061231] border-b border-amber-400/25 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-gold-gradient leading-tight">
              {tr('ಸಂಘಟಕರ ನಿರ್ವಹಣಾ ವಿಭಾಗ', 'Organizer Admin Panel')}
            </h2>
            <div className="flex items-center gap-2 text-[11px] font-semibold mt-0.5">
              <Database className="w-3.5 h-3.5 text-blue-300" />
              {isSupabaseConfigured ? (
                <span className="text-emerald-300">
                  {tr('ಲೈವ್ ಡೇಟಾಬೇಸ್ ಸಂಪರ್ಕಿತವಾಗಿದೆ', 'Live database connected')}
                </span>
              ) : (
                <span className="text-amber-200">
                  {tr('ಪರೀಕ್ಷಾ ಮೋಡ್ (ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ)', 'Demo mode (browser storage)')}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            {authenticated && (
              <>
                {adminEmail && (
                  <span className="hidden md:inline-block px-3 py-1.5 rounded-xl bg-white/6 border border-white/10 text-[11px] font-semibold text-blue-200 max-w-[200px] truncate">
                    {adminEmail}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">{tr('ಲಾಗೌಟ್', 'Logout')}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={tr('ಮುಚ್ಚಿ', 'Close')}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {checkingAuth ? (
            <div className="py-16 text-center text-slate-300">
              {tr('ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...', 'Checking session...')}
            </div>
          ) : !authenticated ? (
            <form
              onSubmit={handleLogin}
              className="max-w-md mx-auto my-8 rounded-3xl bg-[#040e29] border border-amber-400/35 p-6 sm:p-8"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center mx-auto mb-4">
                <Lock className="w-7 h-7 text-amber-300" />
              </div>
              <h3 className="text-xl font-extrabold text-white text-center mb-1">
                {tr('ಸಂಘಟಕರ ಲಾಗಿನ್', 'Organizer Login')}
              </h3>
              <p className="text-xs text-slate-400 text-center mb-6">
                {isSupabaseConfigured
                  ? tr(
                      'ನಿಮ್ಮ ಅಧಿಕೃತ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಲಾಗಿನ್ ಆಗಿ.',
                      'Sign in with your organizer email and password.'
                    )
                  : tr(
                      'ಪರೀಕ್ಷಾ ಮೋಡ್‌ನಲ್ಲಿ ನೋಡಲು ಸಂಘಟಕರ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.',
                      'Enter the organizer passcode to preview in demo mode.'
                    )}
              </p>

              <div className="space-y-4">
                {isSupabaseConfigured && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {tr('ಇಮೇಲ್ ವಿಳಾಸ', 'Email Address')}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/15 focus:border-amber-400 outline-none text-white text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {tr('ಪಾಸ್‌ವರ್ಡ್', 'Password')}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tr('ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ', 'Enter password')}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/70 border border-white/15 focus:border-amber-400 outline-none text-white text-sm"
                  />
                </div>

                {loginError && (
                  <p className="text-xs font-semibold text-rose-400 text-center">{loginError}</p>
                )}

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="btn-gold w-full py-3 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
                >
                  {loggingIn
                    ? tr('ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...', 'Signing in...')
                    : tr('ಒಳಗೆ ಪ್ರವೇಶಿಸಿ', 'Sign In')}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: tr('ಒಟ್ಟು ನೋಂದಣಿ', 'Total Registered'), val: stats.total, cls: 'text-white' },
                  { label: tr('ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ', 'Pending'), val: stats.pending, cls: 'text-amber-300' },
                  { label: tr('ದೃಢೀಕೃತ', 'Approved'), val: stats.approved, cls: 'text-emerald-300' },
                  { label: tr('ಮರುಪಾವತಿ', 'Refunded'), val: stats.refunded, cls: 'text-sky-300' },
                  { label: tr('ಒಟ್ಟು ಶುಲ್ಕ (₹)', 'Total Fee (₹)'), val: `₹${stats.totalCollection}`, cls: 'text-amber-300' },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl bg-[#040e29] border border-white/12 p-3.5 text-center"
                  >
                    <div className={`font-display text-2xl font-extrabold ${s.cls}`}>{s.val}</div>
                    <div className="text-[11px] text-slate-400 font-semibold mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5 no-print">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={tr(
                      'ಹೆಸರು, ಫೋನ್, UTR, ಊರು ಹುಡುಕಿ...',
                      'Search name, phone, UTR, village...'
                    )}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 outline-none text-xs sm:text-sm text-white"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#040e29] border border-white/15 text-xs sm:text-sm text-white"
                >
                  <option value="all">{tr('ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು', 'All Statuses')}</option>
                  <option value="pending">{tr('ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ', 'Pending')}</option>
                  <option value="approved">{tr('ದೃಢೀಕೃತ', 'Approved')}</option>
                  <option value="rejected">{tr('ತಿರಸ್ಕೃತ', 'Rejected')}</option>
                  <option value="refunded">{tr('ಮರುಪಾವತಿಸಲಾಗಿದೆ', 'Refunded')}</option>
                </select>

                <select
                  value={positionFilter}
                  onChange={(e) => setPositionFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#040e29] border border-white/15 text-xs sm:text-sm text-white"
                >
                  <option value="all">{tr('ಎಲ್ಲಾ ಸ್ಥಾನಗಳು', 'All Positions')}</option>
                  {PLAYING_POSITIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {tr(p.shortLabel, p.shortLabelEn)}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={loadPlayers}
                  title={tr('ರಿಫ್ರೆಶ್', 'Refresh')}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAuctionIndex(0)}
                  disabled={filtered.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-blue-400/50 text-xs font-extrabold text-white shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <Gavel className="w-4 h-4 text-amber-300" />
                  <span>{tr('ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ಮೋಡ್', 'Live Auction Mode')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportPlayersToCSV(filtered, lang)}
                  disabled={filtered.length === 0}
                  className="btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>{tr('CSV ಡೌನ್‌ಲೋಡ್', 'Export CSV')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{tr('ಮುದ್ರಿಸಿ', 'Print')}</span>
                </button>
              </div>

              {/* Players list */}
              {loading ? (
                <div className="py-12 text-center text-slate-300">
                  {tr('ಲೋಡ್ ಆಗುತ್ತಿದೆ...', 'Loading players...')}
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl bg-[#040e29] border border-white/10 py-14 text-center text-slate-400 text-sm">
                  {tr('ಯಾವುದೇ ನೋಂದಣಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.', 'No registrations found.')}
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((p) => {
                    const st = STATUS_META[p.status] || STATUS_META.pending
                    const busy = actionBusyId === p.id
                    return (
                      <div
                        key={p.id}
                        className="rounded-2xl bg-[#040e29]/90 border border-white/12 p-4 flex flex-col lg:flex-row gap-4 lg:items-center justify-between"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-14 h-14 rounded-xl overflow-hidden border border-amber-400/40 bg-blue-950 flex items-center justify-center shrink-0">
                            {p.photo_url ? (
                              <img
                                src={p.photo_url}
                                alt={p.full_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-display text-xl font-extrabold text-amber-300">
                                {String(p.full_name || 'P').charAt(0)}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[11px]">
                                {p.reg_code}
                              </span>
                              <span className="font-extrabold text-white text-base">
                                {p.full_name}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.className}`}
                              >
                                {getStatusLabel(p.status, lang)}
                              </span>
                            </div>

                            <div className="text-xs text-slate-300 flex flex-wrap gap-x-3 gap-y-1">
                              <span>📞 {p.phone}</span>
                              <span>📍 {p.village}</span>
                              <span>🏐 {getPositionLabel(p.position, lang)}</span>
                              <span>
                                {tr(`ವಯಸ್ಸು: ${p.age}`, `Age: ${p.age}`)}
                              </span>
                            </div>

                            <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                              <span>
                                {getCategoryLabel(p.category || PLAYER_CATEGORIES[0].value, lang)}
                              </span>
                              <span className="text-amber-200 font-semibold">
                                UTR: {p.utr_number}
                              </span>
                              <span>{formatKannadaDateTime(p.created_at, lang)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                          <button
                            type="button"
                            onClick={() => {
                              const idx = filtered.findIndex((item) => item.id === p.id)
                              setAuctionIndex(idx >= 0 ? idx : 0)
                            }}
                            title={tr('ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ತೋರಿಸಿ', 'Show Auction Card')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-400/18 hover:bg-amber-400/30 border border-amber-400/45 text-xs font-bold text-amber-200 cursor-pointer"
                          >
                            <IdCard className="w-3.5 h-3.5" />
                            <span>{tr('ಕಾರ್ಡ್', 'Card')}</span>
                          </button>

                          {p.payment_screenshot_url && (
                            <button
                              type="button"
                              onClick={() => openProof(p)}
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/35 text-xs font-bold text-blue-200 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{tr('ರಸೀದಿ', 'Receipt')}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy || p.status === 'approved'}
                            onClick={() => handleStatusChange(p.id, 'approved')}
                            title={tr('ದೃಢೀಕರಿಸಿ', 'Approve')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-xs font-bold text-emerald-300 cursor-pointer disabled:opacity-40"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{tr('ದೃಢೀಕರಿಸಿ', 'Approve')}</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy || p.status === 'refunded'}
                            onClick={() => handleStatusChange(p.id, 'refunded')}
                            title={tr('ಮರುಪಾವತಿಸಲಾಗಿದೆ', 'Mark Refunded')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-xs font-bold text-sky-300 cursor-pointer disabled:opacity-40"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{tr('ಮರುಪಾವತಿ', 'Refund')}</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy || p.status === 'rejected'}
                            onClick={() => handleStatusChange(p.id, 'rejected')}
                            title={tr('ತಿರಸ್ಕರಿಸಿ', 'Reject')}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-xs font-bold text-rose-300 cursor-pointer disabled:opacity-40"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(p)}
                            title={tr('ಅಳಿಸಿ', 'Delete')}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/8 hover:bg-rose-600/30 border border-white/15 text-xs font-bold text-slate-300 hover:text-rose-200 cursor-pointer disabled:opacity-40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live Auction Card Projector Modal (Jan 11 Bidding Day) */}
      {activeAuctionPlayer && (
        <div
          className="fixed inset-0 z-[95] bg-[#020617]/96 backdrop-blur-xl flex flex-col items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setAuctionIndex(null)}
        >
          <div
            className="w-full max-w-2xl flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="w-full flex items-center justify-between gap-2 px-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold">
                <Gavel className="w-3.5 h-3.5" />
                <span>
                  {tr('ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್', 'AUCTION CARD')} • {auctionIndex + 1} / {filtered.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAuctionIndex(null)}
                aria-label={tr('ಮುಚ್ಚಿ', 'Close')}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Broadcast-Style Player Auction Card (NO phone/UTR shown publicly!) */}
            <div className="w-full relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#102d74] via-[#071845] to-[#03091d] border-2 border-amber-400/75 p-6 sm:p-9 shadow-[0_30px_90px_rgba(245,158,11,0.3)] text-center">
              <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[220px] rounded-full bg-amber-400/18 blur-3xl" />

              <div className="relative z-10 flex flex-col items-center">
                <div className="text-xs sm:text-sm font-bold text-amber-200/90 tracking-wide">
                  {tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)}
                </div>
                <div className="font-display text-2xl sm:text-4xl font-extrabold text-gold-gradient leading-tight mt-0.5 mb-5">
                  {tr(TOURNAMENT.title, TOURNAMENT.titleEn)} {TOURNAMENT.year}
                </div>

                {/* Big Player Portrait */}
                <div className="relative mb-7">
                  <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-3xl overflow-hidden border-4 border-amber-400 shadow-[0_18px_45px_rgba(0,0,0,0.6)] bg-blue-950 flex items-center justify-center">
                    {activeAuctionPlayer.photo_url ? (
                      <img
                        src={activeAuctionPlayer.photo_url}
                        alt={activeAuctionPlayer.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-7xl font-extrabold text-amber-300">
                        {String(activeAuctionPlayer.full_name || 'P').charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-lg sm:text-xl tracking-wide shadow-xl whitespace-nowrap">
                    {activeAuctionPlayer.reg_code}
                  </div>
                </div>

                <span className="px-4 py-1.5 rounded-full bg-blue-600/80 border border-blue-400/60 text-white text-sm sm:text-base font-extrabold mb-3">
                  {getPositionLabel(activeAuctionPlayer.position, lang)}
                </span>

                <h3 className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-tight break-words max-w-full">
                  {activeAuctionPlayer.full_name}
                </h3>

                <p className="text-base sm:text-xl font-bold text-blue-200 mt-1.5">
                  {activeAuctionPlayer.village} •{' '}
                  {tr(`ವಯಸ್ಸು: ${activeAuctionPlayer.age}`, `Age: ${activeAuctionPlayer.age}`)}
                </p>

                <div className="mt-5 px-5 py-2.5 rounded-2xl bg-white/8 border border-amber-400/35 text-xs sm:text-sm font-bold text-amber-200">
                  {getCategoryLabel(
                    activeAuctionPlayer.category || PLAYER_CATEGORIES[0].value,
                    lang
                  )}
                </div>
              </div>
            </div>

            {/* Navigation & Download Controls */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={filtered.length <= 1}
                onClick={() =>
                  setAuctionIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold text-white cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{tr('ಹಿಂದಿನ ಆಟಗಾರ', 'Previous')}</span>
              </button>

              <button
                type="button"
                disabled={downloadingCard}
                onClick={handleDownloadAuctionCard}
                className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloadingCard
                    ? tr('ಸಿದ್ಧವಾಗುತ್ತಿದೆ...', 'Preparing...')
                    : tr('ಕಾರ್ಡ್ ಡೌನ್‌ಲೋಡ್', 'Download Card')}
                </span>
              </button>

              <button
                type="button"
                disabled={filtered.length <= 1}
                onClick={() => setAuctionIndex((prev) => (prev + 1) % filtered.length)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold text-white cursor-pointer disabled:opacity-40"
              >
                <span>{tr('ಮುಂದಿನ ಆಟಗಾರ', 'Next')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Screenshot Lightbox */}
      {proofPreviewPlayer && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/92 flex items-center justify-center p-4"
          onClick={() => {
            setProofPreviewPlayer(null)
            setProofPreviewUrl('')
          }}
        >
          <div
            className="max-w-lg w-full glass-panel rounded-3xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-sm font-extrabold text-white">
                  {proofPreviewPlayer.full_name} ({proofPreviewPlayer.reg_code})
                </div>
                <div className="text-xs text-amber-300">
                  UTR: {proofPreviewPlayer.utr_number}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProofPreviewPlayer(null)
                  setProofPreviewUrl('')
                }}
                className="p-2 rounded-xl bg-white/10 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {proofPreviewUrl ? (
              <img
                src={proofPreviewUrl}
                alt={tr('ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್', 'Payment Screenshot')}
                className="w-full max-h-[70vh] object-contain rounded-2xl bg-slate-950"
              />
            ) : (
              <div className="py-10 text-center text-sm text-slate-400">
                {tr(
                  'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
                  'Could not load the payment screenshot.'
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
