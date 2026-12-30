import { useState, useRef, useEffect } from 'react'
import {
  User,
  Volleyball,
  Wallet,
  ChevronRight,
  ChevronLeft,
  Upload,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Printer,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  RefreshCw,
  Clock,
  Lock,
} from 'lucide-react'
import {
  TOURNAMENT,
  PLAYER_CATEGORIES,
  PLAYING_POSITIONS,
  STATUS_META,
  getCategoryLabel,
  getPositionLabel,
  getStatusLabel,
} from '../config'
import { useLang } from '../context/LanguageContext'
import { compressImage, downloadPlayerPassPNG } from '../lib/utils'
import { submitPlayerRegistration } from '../lib/storage'

const INITIAL_FORM = {
  full_name: '',
  phone: '',
  age: '',
  village: '',
  category: PLAYER_CATEGORIES[0].value,
  position: PLAYING_POSITIONS[0].value,
  experience: '-',
  jersey_size: '-',
  jersey_name: '',
  notes: '',
  photoDataUrl: '',
  utr_number: '',
  paymentScreenshotDataUrl: '',
  accepted_rules: false,
}

const STEP_LIST = [
  { num: 1, titleKn: 'ವೈಯಕ್ತಿಕ ವಿವರ', titleEn: 'Personal Details', icon: User },
  { num: 2, titleKn: 'ಆಟದ ಪ್ರೊಫೈಲ್', titleEn: 'Playing Profile', icon: Volleyball },
  { num: 3, titleKn: 'ಪಾವತಿ & ದೃಢೀಕರಣ', titleEn: 'Payment & Confirm', icon: Wallet },
]

export default function RegistrationWizard({ onSuccess }) {
  const { lang, tr } = useLang()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [createdPlayer, setCreatedPlayer] = useState(null)
  const [copiedUpi, setCopiedUpi] = useState(false)
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [qrSavedHint, setQrSavedHint] = useState(false)
  const [sharingQr, setSharingQr] = useState(false)
  const [processingPhoto, setProcessingPhoto] = useState(false)
  const [processingProof, setProcessingProof] = useState(false)
  const [downloadingPass, setDownloadingPass] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const openTimeMs = TOURNAMENT.registrationOpenISO
    ? new Date(TOURNAMENT.registrationOpenISO).getTime()
    : 0
  const closeTimeMs = TOURNAMENT.registrationDeadlineISO
    ? new Date(TOURNAMENT.registrationDeadlineISO).getTime()
    : 0
  const isBeforeOpen = openTimeMs > 0 && nowMs < openTimeMs
  const isAfterClose = closeTimeMs > 0 && nowMs >= closeTimeMs

  useEffect(() => {
    const needOpenTick = openTimeMs > 0 && Date.now() < openTimeMs
    const needCloseTick = closeTimeMs > 0 && Date.now() < closeTimeMs
    if (!needOpenTick && !needCloseTick) return
    const timer = setInterval(() => {
      const current = Date.now()
      setNowMs(current)
      if ((!openTimeMs || current >= openTimeMs) && (!closeTimeMs || current >= closeTimeMs)) {
        clearInterval(timer)
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [openTimeMs, closeTimeMs])

  const photoInputRef = useRef(null)
  const proofInputRef = useRef(null)

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProcessingPhoto(true)
    try {
      const { dataUrl } = await compressImage(file, 640, 0.8)
      updateField('photoDataUrl', dataUrl)
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        photoDataUrl: err.message || tr('ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Could not read the image.'),
      }))
    } finally {
      setProcessingPhoto(false)
      e.target.value = ''
    }
  }

  const handleProofUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProcessingProof(true)
    try {
      const { dataUrl } = await compressImage(file, 900, 0.78)
      updateField('paymentScreenshotDataUrl', dataUrl)
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        paymentScreenshotDataUrl:
          err.message || tr('ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', 'Could not read the image.'),
      }))
    } finally {
      setProcessingProof(false)
      e.target.value = ''
    }
  }

  const validateStep = (targetStep) => {
    const nextErrors = {}

    if (targetStep === 1) {
      if (!form.photoDataUrl) {
        nextErrors.photoDataUrl = tr(
          'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಭಾವಚಿತ್ರ (ಫೋಟೋ) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
          'Please upload your player photo.'
        )
      }
      if (!form.full_name.trim() || form.full_name.trim().length < 2) {
        nextErrors.full_name = tr(
          'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
          'Please enter your full name.'
        )
      }
      const cleanPhone = form.phone.replace(/\D/g, '')
      if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
        nextErrors.phone = tr(
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
          'Please enter a valid 10-digit mobile number.'
        )
      }
      const ageNum = Number(form.age)
      if (!form.age || Number.isNaN(ageNum) || ageNum < 12 || ageNum > 70) {
        nextErrors.age = tr(
          'ದಯವಿಟ್ಟು ಸರಿಯಾದ ವಯಸ್ಸನ್ನು (12-70) ನಮೂದಿಸಿ.',
          'Please enter a valid age (12–70).'
        )
      }
      if (!form.village.trim()) {
        nextErrors.village = tr(
          'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಊರು ಅಥವಾ ವಾರ್ಡ್ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
          'Please enter your village or ward name.'
        )
      }
    }

    if (targetStep === 2) {
      if (!form.position) {
        nextErrors.position = tr(
          'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆಟದ ಸ್ಥಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
          'Please select your playing position.'
        )
      }
    }

    if (targetStep === 3) {
      const cleanUtr = form.utr_number.trim()
      if (!cleanUtr || cleanUtr.length < 6) {
        nextErrors.utr_number = tr(
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ UPI ಟ್ರಾನ್ಸಾಕ್ಷನ್ ಐಡಿ / UTR ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
          'Please enter a valid UPI Transaction ID / UTR number.'
        )
      }
      if (!form.paymentScreenshotDataUrl) {
        nextErrors.paymentScreenshotDataUrl = tr(
          'ದಯವಿಟ್ಟು ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
          'Please upload your payment screenshot.'
        )
      }
      if (!form.accepted_rules) {
        nextErrors.accepted_rules = tr(
          'ಮುಂದುವರಿಯಲು ನಿಯಮಗಳನ್ನು ಒಪ್ಪಿಕೊಳ್ಳುವುದು ಕಡ್ಡಾಯ.',
          'You must accept the rules to continue.'
        )
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(3, s + 1))
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (closeTimeMs > 0 && Date.now() >= closeTimeMs) {
      setNowMs(Date.now())
      setSubmitError(
        tr(
          'ನೋಂದಣಿ ಸಮಯ ಮುಕ್ತಾಯವಾಗಿದೆ. ಇನ್ನಷ್ಟು ಮಾಹಿತಿಗಾಗಿ ಸಂಘಟಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
          'Registration has closed. Please contact the organizers for help.'
        )
      )
      return
    }
    if (!validateStep(1)) {
      setStep(1)
      return
    }
    if (!validateStep(3)) return

    setSubmitting(true)
    setSubmitError('')
    try {
      const saved = await submitPlayerRegistration({
        ...form,
        phone: form.phone.replace(/\D/g, ''),
      })
      setCreatedPlayer(saved)
      onSuccess?.(saved)
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setSubmitError(
        err.message ||
          tr(
            'ನೋಂದಣಿ ಸಲ್ಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
            'Could not submit registration. Please try again.'
          )
      )
    } finally {
      setSubmitting(false)
    }
  }

  const copyUpiId = async () => {
    if (!TOURNAMENT.paymentUpiId) return
    try {
      await navigator.clipboard.writeText(TOURNAMENT.paymentUpiId)
      setCopiedUpi(true)
      setTimeout(() => setCopiedUpi(false), 3000)
    } catch {
      // Fallback for older mobile webviews
      try {
        const el = document.createElement('textarea')
        el.value = TOURNAMENT.paymentUpiId
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
        setCopiedUpi(true)
        setTimeout(() => setCopiedUpi(false), 3000)
      } catch {
        setCopiedUpi(false)
      }
    }
  }

  const copyPhoneNumber = async () => {
    const num = '9743321614'
    try {
      await navigator.clipboard.writeText(num)
      setCopiedPhone(true)
      setTimeout(() => setCopiedPhone(false), 3000)
    } catch {
      try {
        const el = document.createElement('textarea')
        el.value = num
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
        setCopiedPhone(true)
        setTimeout(() => setCopiedPhone(false), 3000)
      } catch {
        setCopiedPhone(false)
      }
    }
  }

  // Trigger native download (and show clear gallery-scan guidance)
  const triggerQrDownload = () => {
    const link = document.createElement('a')
    link.href = TOURNAMENT.paymentQrImage
    link.download = 'khecharahuta-2027-payment-qr.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setQrSavedHint(true)
  }

  // Mobile-friendly 1-tap Share/Save QR directly into PhonePe/GPay/Gallery (with safe download fallback)
  const handleSaveOrShareQr = async () => {
    setSharingQr(true)
    try {
      if (navigator.share && navigator.canShare) {
        const res = await fetch(TOURNAMENT.paymentQrImage)
        const blob = await res.blob()
        const file = new File([blob], 'khecharahuta-2027-payment-qr.png', {
          type: blob.type || 'image/png',
        })
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${TOURNAMENT.titleEn} ${TOURNAMENT.year} — Payment QR`,
          })
          setQrSavedHint(true)
          return
        }
      }
      triggerQrDownload()
    } catch (err) {
      // Ignore user cancelling share sheet; fallback on real errors
      if (err?.name !== 'AbortError') {
        triggerQrDownload()
      }
    } finally {
      setSharingQr(false)
    }
  }

  // Minimal P2P-safe UPI note: direct browser links to personal UPI IDs are blocked by GPay/PhonePe.
  // Keep ONE super-clear QR Save/Share button + Copy UPI ID so every player pays in seconds!

  const handleDownloadPass = async () => {
    if (!createdPlayer) return
    setDownloadingPass(true)
    try {
      await downloadPlayerPassPNG(createdPlayer, TOURNAMENT, lang)
    } finally {
      setDownloadingPass(false)
    }
  }

  const buildWhatsappConfirmUrl = (player) => {
    const msg =
      lang === 'en'
        ? [
            `Hello, I have registered online for *${TOURNAMENT.titleEn} ${TOURNAMENT.year}* Volleyball Tournament.`,
            ``,
            `Registration ID: *${player.reg_code}*`,
            `Name: ${player.full_name}`,
            `Mobile: ${player.phone}`,
            `Village: ${player.village}`,
            `Category: ${getCategoryLabel(player.category, 'en')}`,
            `Position: ${getPositionLabel(player.position, 'en')}`,
            `UTR Number: ${player.utr_number}`,
            ``,
            `Please verify and confirm my registration. Thank you!`,
          ].join('\n')
        : [
            `ನಮಸ್ಕಾರ, ನಾನು *${TOURNAMENT.title} ${TOURNAMENT.year}* ವಾಲಿಬಾಲ್ ಪಂದ್ಯಾಟಕ್ಕೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ರಿಜಿಸ್ಟ್ರೇಷನ್ ಮಾಡಿದ್ದೇನೆ.`,
            ``,
            `ನೋಂದಣಿ ಸಂಖ್ಯೆ: *${player.reg_code}*`,
            `ಹೆಸರು: ${player.full_name}`,
            `ಮೊಬೈಲ್: ${player.phone}`,
            `ಊರು: ${player.village}`,
            `ವಿಭಾಗ: ${player.category}`,
            `ಆಟದ ಸ್ಥಾನ: ${player.position}`,
            `UTR ಸಂಖ್ಯೆ: ${player.utr_number}`,
            ``,
            `ದಯವಿಟ್ಟು ನನ್ನ ನೋಂದಣಿಯನ್ನು ದೃಢೀಕರಿಸಿ. ಧನ್ಯವಾದಗಳು!`,
          ].join('\n')
    return `https://wa.me/${TOURNAMENT.contactWhatsappCountry}?text=${encodeURIComponent(msg)}`
  }

  const resetRegistration = () => {
    setForm(INITIAL_FORM)
    setErrors({})
    setSubmitError('')
    setCreatedPlayer(null)
    setStep(1)
  }

  const previewPlayer = {
    full_name: form.full_name.trim() || tr('ನಿಮ್ಮ ಹೆಸರು', 'Your Name'),
    village: form.village.trim() || tr('ಊರು', 'Village'),
    position: form.position,
    category: form.category,
    age: form.age || '--',
    photo_url: form.photoDataUrl,
  }

  // Locked countdown gate before scheduled opening time (auto-unlocks live without refresh!)
  if (isBeforeOpen) {
    const diff = Math.max(0, openTimeMs - nowMs)
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff / (1000 * 60)) % 60)
    const seconds = Math.floor((diff / 1000) % 60)
    const pad = (n) => String(n).padStart(2, '0')

    return (
      <section id="register" className="py-16 sm:py-24 relative scroll-mt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-gold rounded-3xl p-7 sm:p-12 text-center animate-slide-up">
            <div className="w-20 h-20 rounded-2xl bg-amber-400/20 border-2 border-amber-400/60 flex items-center justify-center mx-auto mb-5 shadow-[0_0_40px_rgba(245,158,11,0.3)]">
              <Lock className="w-10 h-10 text-amber-300" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-bold mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span>{tr('ಶೀಘ್ರದಲ್ಲೇ ಪ್ರಾರಂಭ', 'Opening Soon')}</span>
            </span>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white mb-2">
              {tr('ರಿಜಿಸ್ಟ್ರೇಷನ್ ', 'Registration ')}
              <span className="text-gold-gradient">{tr('ಶೀಘ್ರದಲ್ಲಿ ತೆರೆಯುತ್ತದೆ', 'Opens Shortly')}</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-7">
              {tr(
                `ಆನ್‌ಲೈನ್ ನೋಂದಣಿಯು ನಿಖರವಾಗಿ ${TOURNAMENT.registrationOpenText} ಕ್ಕೆ ತಾನಾಗಿಯೇ ತೆರೆಯುತ್ತದೆ.`,
                `Online registration will automatically open at exactly ${TOURNAMENT.registrationOpenTextEn}.`
              )}
            </p>

            <div className="grid grid-cols-3 gap-3 sm:gap-5 max-w-md mx-auto mb-7">
              {[
                { val: pad(hours), kn: 'ಗಂಟೆ', en: 'Hours' },
                { val: pad(minutes), kn: 'ನಿಮಿಷ', en: 'Minutes' },
                { val: pad(seconds), kn: 'ಸೆಕೆಂಡ್', en: 'Seconds' },
              ].map((item) => (
                <div
                  key={item.en}
                  className="rounded-2xl bg-[#040d28]/90 border border-amber-400/35 py-4 px-2"
                >
                  <div className="font-display text-4xl sm:text-5xl font-extrabold text-amber-300 tabular-nums leading-none">
                    {item.val}
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-slate-300">
                    {tr(item.kn, item.en)}
                  </div>
                </div>
              ))}
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-5 py-3 rounded-2xl bg-blue-950/60 border border-blue-400/25 text-xs sm:text-sm font-semibold text-blue-200">
              <span>
                {tr('ಫೀಜ್:', 'Fee:')}{' '}
                <strong className="text-amber-300">{TOURNAMENT.feeDisplay}</strong>
              </span>
              <span className="opacity-40">•</span>
              <span>
                {tr('ಕೊನೆಯ ದಿನಾಂಕ:', 'Deadline:')}{' '}
                <strong className="text-white">{TOURNAMENT.registrationDeadlineText}</strong>
              </span>
            </div>

            <p className="mt-5 text-xs text-emerald-300 font-semibold">
              {tr(
                'ಈ ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ — ಸಮಯವಾದ ತಕ್ಷಣ ಫಾರಂ ತಾನಾಗಿಯೇ ತೆರೆಯುತ್ತದೆ!',
                'No need to refresh — the registration form unlocks automatically at the exact second!'
              )}
            </p>
          </div>
        </div>
      </section>
    )
  }

  // Automatically closed gate after scheduled registration deadline (zero refresh needed!)
  if (isAfterClose && !createdPlayer) {
    return (
      <section id="register" className="py-16 sm:py-24 relative scroll-mt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-gold rounded-3xl p-7 sm:p-12 text-center animate-slide-up">
            <div className="w-20 h-20 rounded-2xl bg-rose-500/20 border-2 border-rose-400/60 flex items-center justify-center mx-auto mb-5 shadow-[0_0_40px_rgba(244,63,94,0.3)]">
              <Lock className="w-10 h-10 text-rose-300" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs font-bold mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span>{tr('ಕೊನೆಯ ದಿನಾಂಕ ಮುಗಿದಿದೆ', 'Deadline Passed')}</span>
            </span>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white mb-2">
              {tr('ರಿಜಿಸ್ಟ್ರೇಷನ್ ', 'Registration ')}
              <span className="text-rose-300">{tr('ಮುಕ್ತಾಯವಾಗಿದೆ', 'Closed')}</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-6">
              {tr(
                'ಈ ಪಂದ್ಯಾಟದ ಆನ್‌ಲೈನ್ ನೋಂದಣಿ ಸಮಯ ಮುಗಿದಿದೆ. ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ ಆಟಗಾರರಿಗೆ ಧನ್ಯವಾದಗಳು!',
                'Online registration for this tournament has closed. Thank you to all registered players!'
              )}
            </p>

            <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-5 py-3 rounded-2xl bg-blue-950/60 border border-blue-400/25 text-xs sm:text-sm font-semibold text-blue-200 mb-6">
              <span>
                {tr('ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ:', 'Bidding Date:')}{' '}
                <strong className="text-amber-300">
                  {TOURNAMENT.biddingDateText} ({tr(TOURNAMENT.biddingTimeText, TOURNAMENT.biddingTimeTextEn)})
                </strong>
              </span>
              <span className="opacity-40">•</span>
              <span>
                {tr('ಪಂದ್ಯಾಟ:', 'Match:')}{' '}
                <strong className="text-white">{TOURNAMENT.matchDateText}</strong>
              </span>
            </div>

            <div className="text-xs text-slate-300 space-y-1.5">
              <div className="font-bold text-amber-300">
                {tr('ತುರ್ತು ಮಾಹಿತಿಗಾಗಿ ಸಂಘಟಕರನ್ನು ಸಂಪರ್ಕಿಸಿ:', 'For urgent queries, contact organizers:')}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {TOURNAMENT.contacts.map((c) => (
                  <a
                    key={c.phone}
                    href={`tel:${c.phone}`}
                    className="px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-bold text-white"
                  >
                    {tr(c.name, c.nameEn)}: {c.phone}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // Registration confirmation screen
  if (createdPlayer) {
    const st = STATUS_META[createdPlayer.status] || STATUS_META.pending
    return (
      <section id="register" className="py-16 sm:py-24 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-gold rounded-3xl p-6 sm:p-10 text-center animate-slide-up">
            <div className="w-20 h-20 rounded-full bg-emerald-400/20 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-[0_0_40px_rgba(52,211,153,0.35)]">
              <CheckCircle2 className="w-11 h-11 text-emerald-300" />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-gold-gradient mb-2">
              {tr('ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ!', 'Registration Successful!')}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto mb-6">
              {tr(
                `${TOURNAMENT.organizer} ವತಿಯಿಂದ ಶುಭಾಶಯಗಳು. ನಿಮ್ಮ ಪಾವತಿ ವಿವರವನ್ನು ಸಂಘಟಕರು ಪರಿಶೀಲಿಸಿ ಶೀಘ್ರದಲ್ಲೇ ದೃಢೀಕರಿಸುತ್ತಾರೆ.`,
                `Thank you from ${TOURNAMENT.organizerEn}. The organizers will verify your payment details and confirm your spot soon.`
              )}
            </p>

            {/* Digital Pass Preview */}
            <div className="max-w-md mx-auto rounded-3xl bg-gradient-to-br from-[#0a1e4d] via-[#071538] to-[#040c21] border-2 border-amber-400/55 p-6 text-left shadow-2xl mb-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <div className="text-[11px] font-bold text-amber-300">
                    {tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)}
                  </div>
                  <div className="font-display text-xl font-extrabold text-white">
                    {tr(TOURNAMENT.title, TOURNAMENT.titleEn)} {TOURNAMENT.year}
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${st.className}`}>
                  {getStatusLabel(createdPlayer.status, lang)}
                </span>
              </div>

              <div className="flex items-center gap-4 my-5">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-400 bg-blue-950 flex items-center justify-center shrink-0">
                  {createdPlayer.photo_url ? (
                    <img
                      src={createdPlayer.photo_url}
                      alt={createdPlayer.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-3xl font-extrabold text-amber-300">
                      {createdPlayer.full_name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="inline-block px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-extrabold text-sm mb-1.5">
                    {createdPlayer.reg_code}
                  </div>
                  <div className="text-xl font-extrabold text-white truncate">
                    {createdPlayer.full_name}
                  </div>
                  <div className="text-xs font-semibold text-blue-200">
                    {getPositionLabel(createdPlayer.position, lang)} • {createdPlayer.village}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-white/5 p-2.5 border border-white/10">
                  <div className="text-slate-400">{tr('ಮೊಬೈಲ್', 'Mobile')}</div>
                  <div className="font-bold text-white mt-0.5">{createdPlayer.phone}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-2.5 border border-white/10">
                  <div className="text-slate-400">{tr('ವಯಸ್ಸು', 'Age')}</div>
                  <div className="font-bold text-white mt-0.5">
                    {createdPlayer.age} {tr('ವರ್ಷ', 'yrs')}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-2.5 border border-white/10 col-span-2">
                  <div className="text-slate-400">{tr('ವಿಭಾಗ', 'Category')}</div>
                  <div className="font-bold text-amber-200 mt-0.5">
                    {getCategoryLabel(createdPlayer.category, lang)}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-2.5 border border-white/10 col-span-2">
                  <div className="text-slate-400">{tr('UTR ಸಂಖ್ಯೆ', 'UTR Number')}</div>
                  <div className="font-bold text-emerald-300 mt-0.5 break-all">
                    {createdPlayer.utr_number}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-center text-slate-300">
                {tr('ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ:', 'Bidding Date:')}{' '}
                <strong className="text-amber-300">{TOURNAMENT.biddingDateText}</strong> (
                {tr(TOURNAMENT.biddingTimeText, TOURNAMENT.biddingTimeTextEn)})
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 no-print">
              <button
                type="button"
                onClick={handleDownloadPass}
                disabled={downloadingPass}
                className="btn-gold inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloadingPass
                    ? tr('ಸಿದ್ಧವಾಗುತ್ತಿದೆ...', 'Preparing...')
                    : tr('ಪಾಸ್ ಡೌನ್‌ಲೋಡ್', 'Download Pass')}
                </span>
              </button>

              <a
                href={buildWhatsappConfirmUrl(createdPlayer)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{tr('ವಾಟ್ಸಾಪ್‌ಗೆ ಕಳುಹಿಸಿ', 'Send on WhatsApp')}</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{tr('ಮುದ್ರಿಸಿ', 'Print')}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={resetRegistration}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-amber-300 transition-colors cursor-pointer no-print"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{tr('ಮತ್ತೊಬ್ಬ ಆಟಗಾರರನ್ನು ನೋಂದಾಯಿಸಿ', 'Register another player')}</span>
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="register" className="py-16 sm:py-24 relative scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{tr('ಆನ್‌ಲೈನ್ ಬಿಡ್ಡಿಂಗ್ ನೋಂದಣಿ', 'Online Bidding Registration')}</span>
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            {tr('ಆಟಗಾರರ ', 'Player ')}
            <span className="text-gold-gradient">
              {tr('ರಿಜಿಸ್ಟ್ರೇಷನ್ ಫಾರಂ', 'Registration Form')}
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            {tr(
              'ಕೇವಲ 3 ಸುಲಭ ಹಂತಗಳಲ್ಲಿ ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಿ • ಫೀಜ್: ',
              'Complete registration in 3 easy steps • Fee: '
            )}
            <strong className="text-amber-300">{TOURNAMENT.feeDisplay}</strong>
          </p>
        </div>

        {/* Step Indicator */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {STEP_LIST.map((item) => {
              const Icon = item.icon
              const active = step === item.num
              const completed = step > item.num
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => {
                    if (item.num < step) setStep(item.num)
                  }}
                  className={`rounded-2xl p-3 sm:p-4 border text-left transition-all flex items-center gap-2.5 sm:gap-3 ${
                    active
                      ? 'glass-gold border-amber-400/70'
                      : completed
                      ? 'bg-emerald-500/12 border-emerald-400/40 cursor-pointer'
                      : 'glass-panel border-white/10 opacity-65'
                  }`}
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 font-bold ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : completed
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {completed ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] sm:text-[11px] font-bold text-slate-400">
                      {tr(`ಹಂತ ${item.num}`, `Step ${item.num}`)}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-white truncate">
                      {tr(item.titleKn, item.titleEn)}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Form Area */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-8"
          >
            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-5 animate-slide-up">
                <div className="pb-4 border-b border-white/10">
                  <h3 className="text-xl font-extrabold text-amber-300">
                    {tr('1. ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ', '1. Enter Personal Details')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {tr(
                      'ಬಿಡ್ಡಿಂಗ್ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು ಸರಿಯಾಗಿ ಕಾಣಲು ನಿಖರವಾದ ಮಾಹಿತಿ ನೀಡಿ.',
                      'Please provide accurate details for the bidding list.'
                    )}
                  </p>
                </div>

                {/* Photo upload */}
                <div
                  className={`flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-blue-950/50 border border-dashed p-4 transition-colors ${
                    errors.photoDataUrl ? 'border-rose-400' : 'border-amber-400/35'
                  }`}
                >
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-900 border-2 border-amber-400/50 flex items-center justify-center shrink-0">
                    {form.photoDataUrl ? (
                      <img
                        src={form.photoDataUrl}
                        alt={tr('ಆಟಗಾರರ ಭಾವಚಿತ್ರ', 'Player Photo')}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-10 h-10 text-slate-500" />
                    )}
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <div className="text-sm font-bold text-white">
                      {tr('ಆಟಗಾರರ ಭಾವಚಿತ್ರ (ಫೋಟೋ)', 'Player Photo')}{' '}
                      <span className="text-rose-400">*</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 mb-3">
                      {tr(
                        'ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಪಾಸ್‌ಗಾಗಿ ಸ್ಪಷ್ಟವಾದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡುವುದು ಕಡ್ಡಾಯ.',
                        'A clear photo is required for your bidding card and digital pass.'
                      )}
                    </p>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        disabled={processingPhoto}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {processingPhoto
                            ? tr('ಸಿದ್ಧವಾಗುತ್ತಿದೆ...', 'Processing...')
                            : form.photoDataUrl
                            ? tr('ಫೋಟೋ ಬದಲಾಯಿಸಿ', 'Change Photo')
                            : tr('ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ', 'Choose Photo')}
                        </span>
                      </button>
                      {form.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() => updateField('photoDataUrl', '')}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{tr('ತೆಗೆದುಹಾಕಿ', 'Remove')}</span>
                        </button>
                      )}
                    </div>
                    {errors.photoDataUrl && (
                      <p className="text-xs text-rose-400 mt-2 flex items-center justify-center sm:justify-start gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {errors.photoDataUrl}
                      </p>
                    )}
                  </div>
                </div>

                {/* Full name & phone */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-200 mb-1.5">
                      {tr('ಪೂರ್ಣ ಹೆಸರು', 'Full Name')} <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.full_name}
                      onChange={(e) => updateField('full_name', e.target.value)}
                      placeholder={tr('ಉದಾ: ರೋಹನ್ ಶೆಟ್ಟಿ', 'e.g. Rohan Shetty')}
                      className="w-full px-4 py-3 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 outline-none text-white placeholder:text-slate-500"
                    />
                    {errors.full_name && (
                      <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {errors.full_name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-200 mb-1.5">
                      {tr('ಮೊಬೈಲ್ / ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ', 'Mobile / WhatsApp Number')}{' '}
                      <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, ''))}
                      placeholder={tr('10 ಅಂಕಿಯ ಸಂಖ್ಯೆ', '10-digit mobile number')}
                      className="w-full px-4 py-3 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 outline-none text-white placeholder:text-slate-500"
                    />
                    {errors.phone && (
                      <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Age & Village */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-200 mb-1.5">
                      {tr('ವಯಸ್ಸು', 'Age')} <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min={12}
                      max={70}
                      value={form.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      placeholder={tr('ಉದಾ: 23', 'e.g. 23')}
                      className="w-full px-4 py-3 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 outline-none text-white placeholder:text-slate-500"
                    />
                    {errors.age && (
                      <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {errors.age}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-slate-200 mb-1.5">
                      {tr('ಊರು / ವಾರ್ಡ್', 'Village / Ward')} <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.village}
                      onChange={(e) => updateField('village', e.target.value)}
                      placeholder={tr('ನಿಮ್ಮ ಊರು ಅಥವಾ ವಾರ್ಡ್ ಹೆಸರು', 'Enter your village or ward name')}
                      className="w-full px-4 py-3 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 outline-none text-white placeholder:text-slate-500"
                    />
                    {errors.village && (
                      <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {errors.village}
                      </p>
                    )}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-bold text-slate-200 mb-2">
                    {tr('ಆಟಗಾರರ ವಿಭಾಗ', 'Player Category')} <span className="text-rose-400">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {PLAYER_CATEGORIES.map((cat) => {
                      const active = form.category === cat.value
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => updateField('category', cat.value)}
                          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                            active
                              ? 'bg-amber-400/15 border-amber-400 shadow-[0_0_20px_rgba(250,204,21,0.16)]'
                              : 'bg-[#040e29] border-white/15 hover:border-white/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold text-white">
                              {tr(cat.value, cat.labelEn)}
                            </span>
                            <span
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                active ? 'border-amber-400 bg-amber-400' : 'border-slate-500'
                              }`}
                            >
                              {active && <Check className="w-3 h-3 text-slate-950" strokeWidth={3} />}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            {tr(cat.description, cat.descriptionEn)}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-6 animate-slide-up">
                <div className="pb-4 border-b border-white/10">
                  <h3 className="text-xl font-extrabold text-amber-300">
                    {tr('2. ನಿಮ್ಮ ಆಟದ ಪ್ರೊಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ', '2. Select Your Playing Position')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {tr(
                      'ತಂಡದ ಮಾಲೀಕರಿಗೆ ಬಿಡ್ಡಿಂಗ್ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ ಆಟದ ಶೈಲಿಯನ್ನು ತಿಳಿಯಲು ಇದು ಸಹಕಾರಿಯಾಗುತ್ತದೆ.',
                      'Helps team owners understand your playing role during the auction.'
                    )}
                  </p>
                </div>

                {/* Positions */}
                <div>
                  <label className="block text-sm font-bold text-slate-200 mb-2.5">
                    {tr('ಪ್ರಮುಖ ಆಟದ ಸ್ಥಾನ', 'Primary Playing Position')}{' '}
                    <span className="text-rose-400">*</span>
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {PLAYING_POSITIONS.map((pos) => {
                      const active = form.position === pos.value
                      return (
                        <button
                          key={pos.value}
                          type="button"
                          onClick={() => updateField('position', pos.value)}
                          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                            active
                              ? 'bg-amber-400/15 border-amber-400 shadow-[0_0_20px_rgba(250,204,21,0.16)]'
                              : 'bg-[#040e29] border-white/15 hover:border-white/30'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-blue-950 text-blue-300 border border-white/10'
                            }`}
                          >
                            <Volleyball className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-extrabold text-white">
                              {tr(pos.value, pos.labelEn)}
                            </div>
                            <div className="text-xs text-slate-400">
                              {tr(pos.subtitle, pos.subtitleEn)}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-6 animate-slide-up">
                <div className="pb-4 border-b border-white/10">
                  <h3 className="text-xl font-extrabold text-amber-300">
                    {tr(
                      `3. ನೋಂದಣಿ ಶುಲ್ಕ ಪಾವತಿ (${TOURNAMENT.feeDisplay})`,
                      `3. Registration Fee Payment (${TOURNAMENT.feeDisplay})`
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {tr(
                      `ಕೆಳಗಿನ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ${TOURNAMENT.feeDisplay} ಪಾವತಿಸಿ, ನಂತರ UTR ಸಂಖ್ಯೆ ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.`,
                      `Scan the QR code below to pay ${TOURNAMENT.feeDisplay}, then enter your UTR number and upload the screenshot.`
                    )}
                  </p>
                </div>

                {/* Payment QR Box — ultra-simple single-action flow */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0b1f54] to-[#061130] border border-amber-400/40 p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="bg-white rounded-2xl p-2.5 shadow-xl shrink-0">
                      <img
                        src={TOURNAMENT.paymentQrImage}
                        alt={tr('ಪಾವತಿ QR ಕೋಡ್', 'Payment QR Code')}
                        className="w-48 h-auto rounded-xl object-contain"
                      />
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-3.5">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/35">
                        <Wallet className="w-3.5 h-3.5" />
                        <span>
                          {tr(
                            `ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ: ${TOURNAMENT.feeDisplay}`,
                            `Amount Payable: ${TOURNAMENT.feeDisplay}`
                          )}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs text-slate-400">
                          {tr('ಪಾವತಿ ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು', 'Payee Name')}
                        </div>
                        <div className="text-lg font-extrabold text-white">
                          {TOURNAMENT.paymentPayeeName}
                        </div>
                      </div>

                      {/* ONE clear primary button */}
                      <button
                        type="button"
                        onClick={handleSaveOrShareQr}
                        disabled={sharingQr}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black transition-colors cursor-pointer shadow-lg disabled:opacity-60 w-full sm:w-auto"
                      >
                        <Download className="w-4 h-4" />
                        <span>
                          {sharingQr
                            ? tr('ಸಿದ್ಧವಾಗುತ್ತಿದೆ...', 'Preparing...')
                            : tr('QR ಉಳಿಸಿ & ₹100 ಪಾವತಿಸಿ', 'Save QR & Pay ₹100')}
                        </span>
                      </button>

                      <p className="text-xs text-blue-100/90 leading-relaxed">
                        {qrSavedHint
                          ? tr(
                              '✅ ಈಗ PhonePe / Google Pay / Paytm ತೆರೆದು → Scan QR → Gallery ಯಿಂದ ಈ QR ಆಯ್ಕೆಮಾಡಿ ₹100 ಪಾವತಿಸಿ!',
                              '✅ Now open PhonePe / Google Pay / Paytm → Scan QR → Upload this QR from Gallery → Pay ₹100!'
                            )
                          : tr(
                              'QR ಉಳಿಸಿ (ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದು) PhonePe / Google Pay / Paytm ನಲ್ಲಿ ಗ್ಯಾಲರಿಯಿಂದ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ₹100 ಪಾವತಿಸಿ.',
                              'Save or screenshot the QR, then upload it inside PhonePe / Google Pay / Paytm to pay ₹100.'
                            )}
                      </p>

                      {TOURNAMENT.paymentUpiId && (
                        <div className="space-y-2 pt-0.5">
                          <div className="flex items-center justify-center sm:justify-start gap-2">
                            <code className="px-3 py-1.5 rounded-lg bg-slate-950/80 border border-white/15 text-xs text-amber-200 font-bold select-all">
                              {TOURNAMENT.paymentUpiId}
                            </code>
                            <button
                              type="button"
                              onClick={copyUpiId}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                            >
                              {copiedUpi ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>{tr('ಕಾಪಿ ಆಯಿತು', 'Copied')}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{tr('ಕಾಪಿ', 'Copy')}</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Alternative: pay directly to phone number 9743321614 (Vilas) */}
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
                            <span className="text-slate-300 font-semibold">
                              {tr('ಅಥವಾ ಫೋನ್ ನಂಬರ್:', 'Or pay to number:')}
                            </span>
                            <code className="px-3 py-1.5 rounded-lg bg-slate-950/80 border border-emerald-400/35 text-xs text-emerald-300 font-black tracking-wide select-all">
                              9743321614
                            </code>
                            <span className="text-slate-200 font-bold">
                              ({tr('ವಿಲಾಸ್', 'Vilas')})
                            </span>
                            <button
                              type="button"
                              onClick={copyPhoneNumber}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                            >
                              {copiedPhone ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>{tr('ಕಾಪಿ ಆಯಿತು', 'Copied')}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{tr('ಕಾಪಿ', 'Copy')}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-2 rounded-xl bg-emerald-500/12 border border-emerald-400/30 p-3 text-left">
                        <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        <p className="text-xs text-emerald-100 leading-relaxed">
                          {tr(
                            'ಬಿಡ್ಡಿಂಗ್‌ನಲ್ಲಿ ಹರಾಜಾಗದ ಆಟಗಾರರಿಗೆ ₹100/- ಶುಲ್ಕವನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗುವುದು.',
                            'The ₹100/- entry fee will be refunded if you remain unsold in the auction.'
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* UTR input */}
                <div>
                  <label className="block text-sm font-bold text-slate-200 mb-1.5">
                    {tr('UPI ಟ್ರಾನ್ಸಾಕ್ಷನ್ ಐಡಿ / UTR ಸಂಖ್ಯೆ', 'UPI Transaction ID / UTR Number')}{' '}
                    <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.utr_number}
                    onChange={(e) => updateField('utr_number', e.target.value)}
                    placeholder={tr('ಉದಾ: 432156789012', 'e.g. 432156789012')}
                    className="w-full px-4 py-3 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 outline-none text-white placeholder:text-slate-500 tracking-wider font-semibold"
                  />
                  {errors.utr_number && (
                    <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.utr_number}
                    </p>
                  )}
                </div>

                {/* Payment screenshot upload */}
                <div>
                  <label className="block text-sm font-bold text-slate-200 mb-1.5">
                    {tr('ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್', 'Upload Payment Screenshot')}{' '}
                    <span className="text-rose-400">*</span>
                  </label>
                  <input
                    ref={proofInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProofUpload}
                    className="hidden"
                  />

                  {form.paymentScreenshotDataUrl ? (
                    <div className="rounded-2xl bg-[#040e29] border border-emerald-400/45 p-3 flex items-center gap-4">
                      <img
                        src={form.paymentScreenshotDataUrl}
                        alt={tr('ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್', 'Payment Screenshot')}
                        className="w-20 h-24 rounded-xl object-cover border border-white/15 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{tr('ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ', 'Screenshot uploaded')}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() => proofInputRef.current?.click()}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                          >
                            {tr('ಬದಲಾಯಿಸಿ', 'Change')}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateField('paymentScreenshotDataUrl', '')}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-xs font-bold text-rose-300 cursor-pointer"
                          >
                            {tr('ತೆಗೆದುಹಾಕಿ', 'Remove')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => proofInputRef.current?.click()}
                      disabled={processingProof}
                      className={`w-full rounded-2xl border-2 border-dashed bg-[#040e29]/80 py-7 px-4 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                        errors.paymentScreenshotDataUrl
                          ? 'border-rose-400'
                          : 'border-amber-400/35 hover:border-amber-400/70'
                      }`}
                    >
                      <Upload className="w-8 h-8 text-amber-300" />
                      <span className="text-sm font-bold text-white">
                        {processingProof
                          ? tr('ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ...', 'Processing screenshot...')
                          : tr(
                              'ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಆಯ್ಕೆಮಾಡಲು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ',
                              'Click here to upload payment screenshot'
                            )}
                      </span>
                      <span className="text-xs text-slate-400">
                        {tr('JPG, PNG ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಚಿತ್ರಗಳು', 'JPG, PNG or screenshot images')}
                      </span>
                    </button>
                  )}

                  {errors.paymentScreenshotDataUrl && (
                    <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.paymentScreenshotDataUrl}
                    </p>
                  )}
                </div>

                {/* Rules consent */}
                <label className="flex items-start gap-3 p-4 rounded-2xl bg-blue-950/55 border border-white/15 cursor-pointer hover:border-amber-400/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={form.accepted_rules}
                    onChange={(e) => updateField('accepted_rules', e.target.checked)}
                    className="mt-1 w-5 h-5 accent-amber-400 shrink-0 cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {tr(
                      'ನಾನು ಮೇಲಿನ ಎಲ್ಲಾ ನಿಯಮಗಳು, ಬಿಡ್ಡಿಂಗ್ ಷರತ್ತುಗಳು ಮತ್ತು ಸಂಘಟಕರ ನಿರ್ಧಾರವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಓದಿ ಒಪ್ಪಿಕೊಳ್ಳುತ್ತೇನೆ.',
                      'I have read and agree to all tournament rules, bidding terms, and the organizers’ decisions.'
                    )}
                  </span>
                </label>
                {errors.accepted_rules && (
                  <p className="text-xs text-rose-400 -mt-3 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.accepted_rules}
                  </p>
                )}

                {submitError && (
                  <div className="rounded-2xl bg-rose-500/15 border border-rose-400/45 p-4 text-sm font-semibold text-rose-200 flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-bold bg-white/8 hover:bg-white/14 border border-white/15 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{tr('ಹಿಂದೆ', 'Back')}</span>
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-gold inline-flex items-center gap-1.5 px-7 py-3 rounded-xl text-sm sm:text-base font-extrabold cursor-pointer"
                >
                  <span>{tr('ಮುಂದಿನ ಹಂತ', 'Next Step')}</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold btn-shimmer inline-flex items-center gap-2 px-7 sm:px-9 py-3.5 rounded-xl text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-60"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    {submitting
                      ? tr('ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...', 'Submitting...')
                      : tr('ರಿಜಿಸ್ಟ್ರೇಷನ್ ಪೂರ್ಣಗೊಳಿಸಿ', 'Complete Registration')}
                  </span>
                </button>
              )}
            </div>
          </form>

          {/* Live Player Bidding Card Preview */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="glass-gold rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold text-amber-300 tracking-wide">
                  {tr('ಲೈವ್ ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ ಮುನ್ನೋಟ', 'Live Bidding Card Preview')}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-[10px] font-bold text-amber-200 border border-amber-400/35">
                  {TOURNAMENT.year}
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e2a6d] via-[#071840] to-[#040c21] border border-amber-400/45 p-5">
                <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-amber-400/20 blur-2xl" />

                <div className="relative flex flex-col items-center text-center">
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-[0_10px_30px_rgba(245,158,11,0.3)] bg-blue-950 flex items-center justify-center mb-4">
                    {previewPlayer.photo_url ? (
                      <img
                        src={previewPlayer.photo_url}
                        alt={previewPlayer.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-5xl font-extrabold text-amber-300/70">
                        {previewPlayer.full_name.charAt(0)}
                      </span>
                    )}
                  </div>

                  <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold mb-2">
                    {getPositionLabel(previewPlayer.position, lang)}
                  </span>

                  <h4 className="font-display text-2xl font-extrabold text-white leading-tight break-words max-w-full">
                    {previewPlayer.full_name}
                  </h4>

                  <p className="text-xs font-semibold text-blue-200 mt-1">
                    {previewPlayer.village} • {previewPlayer.age} {tr('ವರ್ಷ', 'yrs')}
                  </p>

                  <div className="w-full mt-4 rounded-xl bg-blue-950/70 border border-blue-400/20 py-2 px-3 text-[11px] font-bold text-blue-200">
                    {getCategoryLabel(previewPlayer.category, lang)}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{tr('ನೋಂದಣಿ ಶುಲ್ಕ', 'Entry Fee')}</span>
                  <span className="font-extrabold text-amber-300">{TOURNAMENT.feeDisplay}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{tr('ಕೊನೆಯ ದಿನಾಂಕ', 'Deadline')}</span>
                  <span className="font-bold text-white">{TOURNAMENT.registrationDeadlineText}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{tr('ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ', 'Bidding Date')}</span>
                  <span className="font-bold text-white">{TOURNAMENT.biddingDateText}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
