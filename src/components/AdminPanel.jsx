import { useEffect, useMemo, useRef, useState } from 'react'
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
  Presentation,
  ArchiveRestore,
  Users,
  AlertTriangle,
  Camera,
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
  updatePlayerPhoto,
  softDeletePlayer,
  restorePlayerRecord,
  getPaymentProofUrl,
} from '../lib/storage'
import {
  compressImage,
  exportPlayersToCSV,
  formatKannadaDateTime,
  downloadAuctionCardPNG,
} from '../lib/utils'
import { downloadApprovedAuctionPPTX } from '../lib/pptx'

export default function AdminPanel({ open, onClose, onPlayersChanged }) {
  const { lang, tr } = useLang()
  const [authenticated, setAuthenticated] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [activeTab, setActiveTab] = useState('active') // 'active' | 'deck' | 'deleted'
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(false)
  const [actionError, setActionError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [positionFilter, setPositionFilter] = useState('all')

  const [proofPreviewUrl, setProofPreviewUrl] = useState('')
  const [proofPreviewPlayer, setProofPreviewPlayer] = useState(null)
  const [actionBusyId, setActionBusyId] = useState('')

  // Auction projector deck state
  const [auctionDeck, setAuctionDeck] = useState([])
  const [auctionIndex, setAuctionIndex] = useState(null)
  const [downloadingCard, setDownloadingCard] = useState(false)
  const [pptxBusy, setPptxBusy] = useState(false)
  const [pptxProgress, setPptxProgress] = useState('')

  // Soft-delete reason modal state
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteReason, setDeleteReason] = useState('')

  // Admin replace-player-photo helper
  const photoReplaceInputRef = useRef(null)
  const photoReplaceTargetIdRef = useRef('')

  const loadPlayers = async () => {
    setLoading(true)
    setActionError('')
    try {
      const rows = await fetchAllPlayersAdmin()
      setPlayers(rows)
    } catch (err) {
      setActionError(err.message || tr('ಪಟ್ಟಿ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Failed to load players.'))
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

  // Split active vs soft-deleted backup players
  const activePlayers = useMemo(
    () => players.filter((p) => p.status !== 'deleted'),
    [players]
  )

  const deletedPlayers = useMemo(
    () =>
      players
        .filter((p) => p.status === 'deleted')
        .sort((a, b) => new Date(b.deleted_at || b.created_at) - new Date(a.deleted_at || a.created_at)),
    [players]
  )

  // Approved players ordered cleanly by registration code / approval order for PPT deck!
  const approvedDeckPlayers = useMemo(
    () =>
      activePlayers
        .filter((p) => p.status === 'approved')
        .sort((a, b) => String(a.reg_code || '').localeCompare(String(b.reg_code || ''))),
    [activePlayers]
  )

  const filteredActive = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activePlayers.filter((p) => {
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
  }, [activePlayers, search, statusFilter, positionFilter])

  const filteredDeleted = useMemo(() => {
    const q = search.trim().toLowerCase()
    return deletedPlayers.filter(
      (p) =>
        !q ||
        String(p.full_name || '').toLowerCase().includes(q) ||
        String(p.phone || '').includes(q) ||
        String(p.reg_code || '').toLowerCase().includes(q) ||
        String(p.deleted_reason || '').toLowerCase().includes(q)
    )
  }, [deletedPlayers, search])

  const stats = useMemo(() => {
    const pending = activePlayers.filter((p) => p.status === 'pending').length
    const approved = activePlayers.filter((p) => p.status === 'approved').length
    const refunded = activePlayers.filter((p) => p.status === 'refunded').length
    const totalCollection =
      activePlayers.filter((p) => p.status === 'approved' || p.status === 'pending').length *
      TOURNAMENT.feeAmount
    return {
      total: activePlayers.length,
      pending,
      approved,
      refunded,
      deleted: deletedPlayers.length,
      totalCollection,
    }
  }, [activePlayers, deletedPlayers])

  // Keyboard navigation inside live auction card projector view
  useEffect(() => {
    if (auctionIndex === null || auctionDeck.length === 0) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAuctionIndex(null)
      if (e.key === 'ArrowRight') {
        setAuctionIndex((prev) => (prev === null ? null : (prev + 1) % auctionDeck.length))
      }
      if (e.key === 'ArrowLeft') {
        setAuctionIndex((prev) =>
          prev === null ? null : (prev - 1 + auctionDeck.length) % auctionDeck.length
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [auctionIndex, auctionDeck.length])

  if (!open) return null

  const activeAuctionPlayer =
    auctionIndex !== null && auctionDeck[auctionIndex] ? auctionDeck[auctionIndex] : null

  const openAuctionViewer = (list, startIndex = 0) => {
    if (!list || list.length === 0) return
    setAuctionDeck(list)
    setAuctionIndex(startIndex)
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
    setActionError('')
    try {
      await updatePlayerStatus(playerId, newStatus)
      await loadPlayers()
      onPlayersChanged?.()
    } catch (err) {
      setActionError(err.message || tr('ಸ್ಥಿತಿ ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Failed to update status.'))
    } finally {
      setActionBusyId('')
    }
  }

  const confirmSoftDelete = async (e) => {
    e.preventDefault()
    if (!deleteTarget) return
    setActionBusyId(deleteTarget.id)
    setActionError('')
    try {
      await softDeletePlayer(deleteTarget.id, deleteReason)
      setDeleteTarget(null)
      setDeleteReason('')
      await loadPlayers()
      onPlayersChanged?.()
    } catch (err) {
      setActionError(
        err.message ||
          tr(
            'ಸುರಕ್ಷಿತವಾಗಿ ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Supabase ನಲ್ಲಿ deleted ಕಾಲಂ SQL ರನ್ ಮಾಡಿದ್ದೀರಾ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
            'Could not move player to backup. Make sure you ran the soft-delete SQL migration in Supabase.'
          )
      )
    } finally {
      setActionBusyId('')
    }
  }

  const handleRestore = async (player) => {
    setActionBusyId(player.id)
    setActionError('')
    try {
      await restorePlayerRecord(player.id)
      await loadPlayers()
      onPlayersChanged?.()
    } catch (err) {
      setActionError(err.message || tr('ಮರುಸ್ಥಾಪಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Failed to restore player.'))
    } finally {
      setActionBusyId('')
    }
  }

  const triggerPhotoReplace = (playerId) => {
    photoReplaceTargetIdRef.current = playerId
    photoReplaceInputRef.current?.click()
  }

  const handlePhotoReplaceFile = async (e) => {
    const file = e.target.files?.[0]
    const targetId = photoReplaceTargetIdRef.current
    e.target.value = ''
    if (!file || !targetId) return

    setActionBusyId(targetId)
    setActionError('')
    try {
      const { dataUrl } = await compressImage(file, 640, 0.8)
      await updatePlayerPhoto(targetId, dataUrl)
      await loadPlayers()
      onPlayersChanged?.()
    } catch (err) {
      setActionError(
        err.message || tr('ಫೋಟೋ ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Could not update player photo.')
      )
    } finally {
      setActionBusyId('')
      photoReplaceTargetIdRef.current = ''
    }
  }

  const handleDownloadAuctionCard = async (player) => {
    if (!player) return
    setDownloadingCard(true)
    try {
      await downloadAuctionCardPNG(player, TOURNAMENT, lang)
    } finally {
      setDownloadingCard(false)
    }
  }

  const handleDownloadPPTX = async () => {
    if (approvedDeckPlayers.length === 0) return
    setPptxBusy(true)
    setActionError('')
    try {
      await downloadApprovedAuctionPPTX(
        approvedDeckPlayers,
        TOURNAMENT,
        lang,
        (done, total) => setPptxProgress(`${done} / ${total}`)
      )
    } catch (err) {
      setActionError(err.message || tr('PPT ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Could not generate PowerPoint deck.'))
    } finally {
      setPptxBusy(false)
      setPptxProgress('')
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
                  onClick={() => window.open('/publicity-poster.html', '_blank', 'noopener,noreferrer')}
                  title={tr('QR ಪ್ರಚಾರ ಪೋಸ್ಟರ್ ತೆರೆಯಿರಿ', 'Open QR Publicity Poster')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400/18 hover:bg-amber-400/30 border border-amber-400/45 text-xs font-bold text-amber-200 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tr('QR ಪೋಸ್ಟರ್', 'QR Poster')}</span>
                </button>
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
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                {[
                  { label: tr('ಸಕ್ರಿಯ ನೋಂದಣಿ', 'Active'), val: stats.total, cls: 'text-white' },
                  { label: tr('ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ', 'Pending'), val: stats.pending, cls: 'text-amber-300' },
                  { label: tr('ದೃಢೀಕೃತ (PPT)', 'Approved (PPT)'), val: stats.approved, cls: 'text-emerald-300' },
                  { label: tr('ಮರುಪಾವತಿ', 'Refunded'), val: stats.refunded, cls: 'text-sky-300' },
                  { label: tr('ಅಳಿಸಿದ ಬ್ಯಾಕಪ್', 'Deleted Backup'), val: stats.deleted, cls: 'text-rose-300' },
                  { label: tr('ಒಟ್ಟು ಶುಲ್ಕ (₹)', 'Total Fee (₹)'), val: `₹${stats.totalCollection}`, cls: 'text-amber-300' },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl bg-[#040e29] border border-white/12 p-3 text-center"
                  >
                    <div className={`font-display text-2xl font-extrabold ${s.cls}`}>{s.val}</div>
                    <div className="text-[10px] sm:text-[11px] text-slate-400 font-semibold mt-0.5 leading-tight">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#040e29] border border-white/10 no-print">
                <button
                  type="button"
                  onClick={() => setActiveTab('active')}
                  className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    activeTab === 'active'
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-white/8'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>{tr('ನೋಂದಣಿಗಳು', 'Registrations')}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-black/15 text-[11px]">
                    {activePlayers.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('deck')}
                  className={`flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    activeTab === 'deck'
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 shadow'
                      : 'text-emerald-200 hover:bg-white/8'
                  }`}
                >
                  <Presentation className="w-4 h-4" />
                  <span>{tr('ಬಿಡ್ಡಿಂಗ್ ಸ್ಲೈಡ್‌ಗಳು (PPT)', 'Auction Deck (PPT)')}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-black/15 text-[11px]">
                    {approvedDeckPlayers.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('deleted')}
                  className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    activeTab === 'deleted'
                      ? 'bg-rose-500 text-white shadow'
                      : 'text-rose-200 hover:bg-white/8'
                  }`}
                >
                  <ArchiveRestore className="w-4 h-4" />
                  <span>{tr('ಅಳಿಸಿದ ಆಟಗಾರರು', 'Deleted Backup')}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-black/20 text-[11px]">
                    {deletedPlayers.length}
                  </span>
                </button>
              </div>

              {actionError && (
                <div className="rounded-2xl bg-rose-500/15 border border-rose-400/45 p-3.5 text-xs sm:text-sm font-semibold text-rose-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* ======================= TAB 1: ACTIVE REGISTRATIONS ======================= */}
              {activeTab === 'active' && (
                <div className="space-y-4">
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
                      onClick={() => openAuctionViewer(filteredActive, 0)}
                      disabled={filteredActive.length === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 border border-blue-400/50 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                    >
                      <Gavel className="w-4 h-4 text-amber-300" />
                      <span>{tr('ಸ್ಲೈಡ್‌ಶೋ', 'Slideshow')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportPlayersToCSV(filteredActive, lang)}
                      disabled={filteredActive.length === 0}
                      className="btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      <span>{tr('CSV', 'CSV')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>

                  {loading ? (
                    <div className="py-12 text-center text-slate-300">
                      {tr('ಲೋಡ್ ಆಗುತ್ತಿದೆ...', 'Loading players...')}
                    </div>
                  ) : filteredActive.length === 0 ? (
                    <div className="rounded-2xl bg-[#040e29] border border-white/10 py-14 text-center text-slate-400 text-sm">
                      {tr('ಯಾವುದೇ ನೋಂದಣಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.', 'No active registrations found.')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredActive.map((p) => {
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
                                  {p.status === 'approved' && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                                      {tr('PPT ಯಲ್ಲಿದೆ', 'In PPT Deck')}
                                    </span>
                                  )}
                                </div>

                                <div className="text-xs text-slate-300 flex flex-wrap gap-x-3 gap-y-1">
                                  <span>📞 {p.phone}</span>
                                  <span>📍 {p.village}</span>
                                  <span>🏐 {getPositionLabel(p.position, lang)}</span>
                                  <span>{tr(`ವಯಸ್ಸು: ${p.age}`, `Age: ${p.age}`)}</span>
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
                                  const idx = filteredActive.findIndex((item) => item.id === p.id)
                                  openAuctionViewer(filteredActive, idx >= 0 ? idx : 0)
                                }}
                                title={tr('ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ತೋರಿಸಿ', 'Show Auction Card')}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-400/18 hover:bg-amber-400/30 border border-amber-400/45 text-xs font-bold text-amber-200 cursor-pointer"
                              >
                                <IdCard className="w-3.5 h-3.5" />
                                <span>{tr('ಕಾರ್ಡ್', 'Card')}</span>
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => triggerPhotoReplace(p.id)}
                                title={tr('ಆಟಗಾರರ ಫೋಟೋ ಬದಲಾಯಿಸಿ', 'Replace Player Photo')}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/40 text-xs font-bold text-violet-200 cursor-pointer disabled:opacity-40"
                              >
                                <Camera className="w-3.5 h-3.5" />
                                <span>{busy ? tr('...', '...') : tr('ಫೋಟೋ', 'Photo')}</span>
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
                                title={tr('ದೃಢೀಕರಿಸಿ PPT ಗೆ ಸೇರಿಸಿ', 'Approve & Add to PPT')}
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
                                onClick={() => {
                                  setDeleteTarget(p)
                                  setDeleteReason('')
                                }}
                                title={tr('ಬ್ಯಾಕಪ್‌ಗೆ ಸರಿಸಿ (ಅಳಿಸಿ)', 'Move to Deleted Backup')}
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

              {/* ======================= TAB 2: APPROVED AUCTION DECK (PPT) ======================= */}
              {activeTab === 'deck' && (
                <div className="space-y-5">
                  <div className="rounded-3xl bg-gradient-to-r from-[#0b2360] via-[#0d2a70] to-[#081b4a] border border-amber-400/40 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-gold-gradient leading-tight">
                        {tr(
                          'ದೃಢೀಕೃತ ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ PPT ಸ್ಲೈಡ್‌ಗಳು',
                          'Approved Player Auction PPT Deck'
                        )}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-200 mt-1">
                        {tr(
                          'ನೀವು ಆಟಗಾರರನ್ನು "ದೃಢೀಕರಿಸಿ" ಒತ್ತಿದ ತಕ್ಷಣ ಅವರ ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ಇಲ್ಲಿ ಒಂದರ ಕೆಳಗೊಂದು ತಾನಾಗಿಯೇ ಸೇರಿಕೊಳ್ಳುತ್ತದೆ!',
                          'Every time you Approve a player, their bidding card automatically stacks below in this deck!'
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        disabled={approvedDeckPlayers.length === 0}
                        onClick={() => openAuctionViewer(approvedDeckPlayers, 0)}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 border border-blue-400/50 text-xs sm:text-sm font-extrabold text-white cursor-pointer disabled:opacity-50"
                      >
                        <Gavel className="w-4 h-4 text-amber-300" />
                        <span>{tr('ಲೈವ್ ಸ್ಲೈಡ್‌ಶೋ', 'Start Live Slideshow')}</span>
                      </button>

                      <button
                        type="button"
                        disabled={approvedDeckPlayers.length === 0 || pptxBusy}
                        onClick={handleDownloadPPTX}
                        className="btn-gold btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-60"
                      >
                        <Presentation className="w-4 h-4" />
                        <span>
                          {pptxBusy
                            ? tr(`PPT ತಯಾರಾಗುತ್ತಿದೆ (${pptxProgress})...`, `Building PPT (${pptxProgress})...`)
                            : tr('PowerPoint (.pptx) ಡೌನ್‌ಲೋಡ್', 'Download PowerPoint (.pptx)')}
                        </span>
                      </button>
                    </div>
                  </div>

                  {approvedDeckPlayers.length === 0 ? (
                    <div className="rounded-3xl bg-[#040e29] border border-white/10 py-16 px-4 text-center">
                      <Presentation className="w-12 h-12 text-amber-300/60 mx-auto mb-3" />
                      <h4 className="text-lg font-extrabold text-white mb-1">
                        {tr('ಇನ್ನೂ ಯಾವುದೇ ಆಟಗಾರರು PPT ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ', 'No Approved Players in Deck Yet')}
                      </h4>
                      <p className="text-sm text-slate-400 max-w-md mx-auto mb-5">
                        {tr(
                          '"ನೋಂದಣಿಗಳು" ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಆಟಗಾರರ ಪಾವತಿ ಪರಿಶೀಲಿಸಿ "ದೃಢೀಕರಿಸಿ" ಒತ್ತಿದರೆ ಅವರ ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ಇಲ್ಲಿ ಸೇರುತ್ತದೆ.',
                          'Go to the Registrations tab and click Approve on verified players — they will stack right here automatically.'
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('active')}
                        className="btn-gold px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                      >
                        {tr('ನೋಂದಣಿ ಪಟ್ಟಿಗೆ ಹೋಗಿ', 'Go to Registrations')}
                      </button>
                    </div>
                  ) : (
                    /* Vertical stacked 16:9 PowerPoint-style slides preview! */
                    <div className="space-y-5">
                      {approvedDeckPlayers.map((p, idx) => (
                        <div
                          key={p.id}
                          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#11317d] via-[#071845] to-[#03081a] border-2 border-amber-400/55 p-5 sm:p-7 shadow-2xl"
                        >
                          <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-amber-400/25">
                            <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/45 text-amber-200 text-xs font-extrabold">
                              {tr(`ಸ್ಲೈಡ್ #${idx + 1}`, `SLIDE #${idx + 1}`)} / {approvedDeckPlayers.length}
                            </span>

                            <div className="flex items-center gap-2 no-print">
                              <button
                                type="button"
                                disabled={actionBusyId === p.id}
                                onClick={() => triggerPhotoReplace(p.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/45 text-xs font-bold text-violet-200 cursor-pointer disabled:opacity-50"
                              >
                                <Camera className="w-3.5 h-3.5" />
                                <span>{tr('ಫೋಟೋ', 'Photo')}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openAuctionViewer(approvedDeckPlayers, idx)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                              >
                                <Gavel className="w-3.5 h-3.5 text-amber-300" />
                                <span>{tr('ಪೂರ್ಣ ಪರದೆ', 'Fullscreen')}</span>
                              </button>
                              <button
                                type="button"
                                disabled={downloadingCard}
                                onClick={() => handleDownloadAuctionCard(p)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/45 text-xs font-bold text-amber-200 cursor-pointer disabled:opacity-60"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>PNG</span>
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-center gap-6">
                            <div className="w-36 h-40 sm:w-44 sm:h-48 rounded-2xl overflow-hidden border-4 border-amber-400 shadow-xl bg-blue-950 flex items-center justify-center shrink-0">
                              {p.photo_url ? (
                                <img
                                  src={p.photo_url}
                                  alt={p.full_name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="font-display text-5xl font-extrabold text-amber-300">
                                  {String(p.full_name || 'P').charAt(0)}
                                </span>
                              )}
                            </div>

                            <div className="flex-1 text-center sm:text-left min-w-0">
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-2.5">
                                <span className="px-3.5 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-base tracking-wide">
                                  {p.reg_code}
                                </span>
                                <span className="px-3.5 py-1 rounded-xl bg-blue-600/80 border border-blue-400/50 text-white text-sm font-extrabold">
                                  {getPositionLabel(p.position, lang)}
                                </span>
                              </div>

                              <h4 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight break-words">
                                {p.full_name}
                              </h4>

                              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left">
                                <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2">
                                  <div className="text-[10px] text-blue-200">{tr('ಊರು', 'Village')}</div>
                                  <div className="text-sm font-extrabold text-amber-200 truncate">
                                    {p.village}
                                  </div>
                                </div>
                                <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2">
                                  <div className="text-[10px] text-blue-200">{tr('ವಯಸ್ಸು', 'Age')}</div>
                                  <div className="text-sm font-extrabold text-amber-200">
                                    {p.age} {tr('ವರ್ಷ', 'yrs')}
                                  </div>
                                </div>
                                <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2 col-span-2 sm:col-span-1">
                                  <div className="text-[10px] text-blue-200">{tr('ವಿಭಾಗ', 'Category')}</div>
                                  <div className="text-xs font-extrabold text-white truncate">
                                    {getCategoryLabel(p.category || PLAYER_CATEGORIES[0].value, lang)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ======================= TAB 3: DELETED PLAYERS BACKUP ======================= */}
              {activeTab === 'deleted' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-rose-500/10 border border-rose-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-rose-200">
                        {tr('ಅಳಿಸಿದ ಆಟಗಾರರ ಸುರಕ್ಷಿತ ಬ್ಯಾಕಪ್ ಪಟ್ಟಿ', 'Deleted Players Backup Archive')}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {tr(
                          'ತಪ್ಪಾಗಿ ಅಳಿಸಿದ ಯಾವುದೇ ಆಟಗಾರರ ಕಾರ್ಡ್ ಮತ್ತು ವಿವರಗಳು ಇಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ. ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಮರುಸ್ಥಾಪಿಸಬಹುದು!',
                          'Accidentally deleted players remain safely stored here with their cards and reasons. Restore any player in one click!'
                        )}
                      </p>
                    </div>
                    <div className="relative min-w-[200px] no-print">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={tr('ಹೆಸರು, ಕಾರಣ ಹುಡುಕಿ...', 'Search name or reason...')}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#040e29] border border-white/15 focus:border-rose-400 outline-none text-xs text-white"
                      />
                    </div>
                  </div>

                  {filteredDeleted.length === 0 ? (
                    <div className="rounded-2xl bg-[#040e29] border border-white/10 py-14 text-center text-slate-400 text-sm">
                      {tr('ಯಾವುದೇ ಅಳಿಸಿದ ಆಟಗಾರರು ಇಲ್ಲ.', 'No deleted players in backup.')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredDeleted.map((p) => {
                        const busy = actionBusyId === p.id
                        return (
                          <div
                            key={p.id}
                            className="rounded-2xl bg-[#040e29]/90 border border-rose-400/25 p-4 flex flex-col lg:flex-row gap-4 lg:items-center justify-between"
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div className="w-14 h-14 rounded-xl overflow-hidden border border-rose-400/40 bg-blue-950 flex items-center justify-center shrink-0 opacity-85">
                                {p.photo_url ? (
                                  <img
                                    src={p.photo_url}
                                    alt={p.full_name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="font-display text-xl font-extrabold text-rose-300">
                                    {String(p.full_name || 'P').charAt(0)}
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <span className="px-2 py-0.5 rounded bg-slate-600 text-white font-extrabold text-[11px]">
                                    {p.reg_code}
                                  </span>
                                  <span className="font-extrabold text-white text-base">
                                    {p.full_name}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/35 text-[10px] font-bold text-rose-200">
                                    {tr('ಅಳಿಸಲಾಗಿದೆ', 'Deleted')}
                                  </span>
                                </div>

                                <div className="text-xs text-slate-300 flex flex-wrap gap-x-3 gap-y-1">
                                  <span>📞 {p.phone}</span>
                                  <span>📍 {p.village}</span>
                                  <span>🏐 {getPositionLabel(p.position, lang)}</span>
                                  <span className="text-amber-200">UTR: {p.utr_number}</span>
                                </div>

                                <div className="mt-1.5 text-[11px] flex flex-wrap gap-x-3 gap-y-1">
                                  <span className="text-rose-200 font-semibold">
                                    {tr('ಕಾರಣ:', 'Reason:')}{' '}
                                    {p.deleted_reason || tr('ನಮೂದಿಸಿಲ್ಲ', 'Not specified')}
                                  </span>
                                  {p.deleted_at && (
                                    <span className="text-slate-400">
                                      {formatKannadaDateTime(p.deleted_at, lang)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                              <button
                                type="button"
                                onClick={() => {
                                  const idx = filteredDeleted.findIndex((i) => i.id === p.id)
                                  openAuctionViewer(filteredDeleted, idx >= 0 ? idx : 0)
                                }}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-400/18 hover:bg-amber-400/30 border border-amber-400/40 text-xs font-bold text-amber-200 cursor-pointer"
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
                                disabled={busy}
                                onClick={() => handleRestore(p)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-xs font-bold text-emerald-300 cursor-pointer disabled:opacity-40"
                              >
                                <ArchiveRestore className="w-3.5 h-3.5" />
                                <span>{tr('ಮರುಸ್ಥಾಪಿಸಿ', 'Restore')}</span>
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
          )}
        </div>
      </div>

      {/* Soft-Delete Reason Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[92] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <form
            onSubmit={confirmSoftDelete}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md glass-panel rounded-3xl p-6 border border-rose-400/40"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-extrabold text-rose-300">
                  {tr('ಆಟಗಾರರನ್ನು ಬ್ಯಾಕಪ್‌ಗೆ ಸರಿಸಿ', 'Move Player to Deleted Backup')}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  <strong>
                    {deleteTarget.full_name} ({deleteTarget.reg_code})
                  </strong>{' '}
                  {tr(
                    'ಅವರ ಮಾಹಿತಿ ಶಾಶ್ವತವಾಗಿ ಅಳಿಯುವುದಿಲ್ಲ — "ಅಳಿಸಿದ ಆಟಗಾರರು" ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.',
                    'will be safely archived in the Deleted Backup tab and can be restored anytime.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-lg bg-white/10 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              {tr('ಅಳಿಸಲು ಕಾರಣ (ಐಚ್ಛಿಕ)', 'Reason for deleting (optional)')}
            </label>
            <input
              type="text"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder={tr(
                'ಉದಾ: ಡೂಪ್ಲಿಕೇಟ್ ನೋಂದಣಿ / ತಪ್ಪಾದ ಪಾವತಿ',
                'e.g. Duplicate entry / Invalid payment'
              )}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040e29] border border-white/15 focus:border-rose-400 outline-none text-sm text-white mb-5"
            />

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
              >
                {tr('ರದ್ದುಮಾಡಿ', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={actionBusyId === deleteTarget.id}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-xs font-extrabold text-white cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {actionBusyId === deleteTarget.id
                    ? tr('ಸರಿಸಲಾಗುತ್ತಿದೆ...', 'Moving...')
                    : tr('ಬ್ಯಾಕಪ್‌ಗೆ ಸರಿಸಿ', 'Move to Backup')}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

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
                  {tr('ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್', 'AUCTION CARD')} • {auctionIndex + 1} / {auctionDeck.length}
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
                disabled={auctionDeck.length <= 1}
                onClick={() =>
                  setAuctionIndex((prev) => (prev - 1 + auctionDeck.length) % auctionDeck.length)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold text-white cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{tr('ಹಿಂದಿನ ಆಟಗಾರ', 'Previous')}</span>
              </button>

              <button
                type="button"
                disabled={downloadingCard}
                onClick={() => handleDownloadAuctionCard(activeAuctionPlayer)}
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
                disabled={auctionDeck.length <= 1}
                onClick={() => setAuctionIndex((prev) => (prev + 1) % auctionDeck.length)}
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

      {/* Hidden file picker for Admin player photo replacement */}
      <input
        ref={photoReplaceInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoReplaceFile}
        className="hidden"
      />
    </div>
  )
}
