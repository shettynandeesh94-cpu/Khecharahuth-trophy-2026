import { useEffect, useState } from 'react'
import { Calendar, Clock, MapPin, UserPlus, ScrollText, Image as ImageIcon, Wallet } from 'lucide-react'
import { TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'
import Emblem from './Emblem'

function getCountdownState() {
  const now = Date.now()
  const regOpen = TOURNAMENT.registrationOpenISO
    ? new Date(TOURNAMENT.registrationOpenISO).getTime()
    : 0
  const regEnd = new Date(TOURNAMENT.registrationDeadlineISO).getTime()
  const bidTime = new Date(TOURNAMENT.biddingDateISO).getTime()
  const matchTime = new Date(TOURNAMENT.matchDateISO).getTime()

  let labelKn = 'ರಿಜಿಸ್ಟ್ರೇಷನ್ ಕೊನೆಗೊಳ್ಳಲು ಉಳಿದ ಸಮಯ'
  let labelEn = 'Time left until registration closes'
  let target = regEnd

  if (regOpen && now < regOpen) {
    labelKn = 'ರಿಜಿಸ್ಟ್ರೇಷನ್ ಪ್ರಾರಂಭವಾಗಲು ಉಳಿದ ಸಮಯ'
    labelEn = 'Registration opens in'
    target = regOpen
  } else if (now >= regEnd && now < bidTime) {
    labelKn = 'ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ ಆರಂಭವಾಗಲು ಉಳಿದ ಸಮಯ'
    labelEn = 'Time left until player bidding'
    target = bidTime
  } else if (now >= bidTime && now < matchTime) {
    labelKn = 'ಪಂದ್ಯಾಟ ಆರಂಭವಾಗಲು ಉಳಿದ ಸಮಯ'
    labelEn = 'Time left until tournament starts'
    target = matchTime
  } else if (now >= matchTime) {
    labelKn = 'ಪಂದ್ಯಾಟ ಪ್ರಾರಂಭವಾಗಿದೆ!'
    labelEn = 'The tournament has begun!'
    target = now
  }

  const diff = Math.max(0, target - now)
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return { labelKn, labelEn, days, hours, minutes, seconds }
}

export default function Hero({ onOpenPoster }) {
  const { tr } = useLang()
  const [countdown, setCountdown] = useState(() => getCountdownState())

  useEffect(() => {
    const id = setInterval(() => setCountdown(getCountdownState()), 1000)
    return () => clearInterval(id)
  }, [])

  const pad = (n) => String(n).padStart(2, '0')

  return (
    <section
      id="home"
      className="relative pt-24 pb-16 sm:pt-28 sm:pb-24 overflow-hidden court-pattern"
    >
      {/* Stadium Floodlight Beams */}
      <div className="pointer-events-none absolute -top-10 -left-10 w-[55%] h-[560px] floodlight-left opacity-85" />
      <div className="pointer-events-none absolute -top-10 -right-10 w-[55%] h-[560px] floodlight-right opacity-85" />
      <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-blue-600/20 blur-[120px]" />

      {/* Floodlight lamp clusters */}
      <div className="pointer-events-none hidden sm:flex gap-2 absolute top-16 left-6 opacity-50">
        {[...Array(4)].map((_, i) => (
          <span key={i} className="w-3 h-3 rounded-full bg-white shadow-[0_0_24px_8px_rgba(147,197,253,0.9)]" />
        ))}
      </div>
      <div className="pointer-events-none hidden sm:flex gap-2 absolute top-16 right-6 opacity-50">
        {[...Array(4)].map((_, i) => (
          <span key={i} className="w-3 h-3 rounded-full bg-white shadow-[0_0_24px_8px_rgba(147,197,253,0.9)]" />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          {/* Sacred blessing line from poster */}
          <p className="text-xs sm:text-sm font-semibold text-amber-200/90 tracking-wide mb-2.5">
            {tr(TOURNAMENT.blessing, TOURNAMENT.blessingEn)}
          </p>

          {/* Organizer badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/12 border border-amber-400/35 text-amber-300 text-xs sm:text-sm font-bold shadow-[0_0_24px_rgba(250,204,21,0.18)] mb-3">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)}</span>
          </div>

          <p className="text-xs sm:text-sm text-blue-200/90 font-medium mb-1">
            {tr(TOURNAMENT.auspices, TOURNAMENT.auspicesEn)}
          </p>
          <p className="text-base sm:text-xl font-bold text-white tracking-wide mb-6 max-w-2xl">
            {tr(TOURNAMENT.subtitle, TOURNAMENT.subtitleEn)}
          </p>

          {/* Emblem + Main Title */}
          <div className="relative mb-5">
            <div className="absolute inset-0 bg-amber-400/20 blur-3xl rounded-full animate-glow" />
            <Emblem className="relative w-28 h-28 sm:w-36 sm:h-36 mx-auto animate-float drop-shadow-[0_14px_32px_rgba(245,158,11,0.35)]" />
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-7xl lg:text-8xl leading-[1.1] text-gold-gradient tracking-tight">
            {tr(TOURNAMENT.title, TOURNAMENT.titleEn)}
          </h1>

          <div className="mt-2 inline-flex items-center gap-3 px-6 py-1.5 rounded-full bg-gradient-to-r from-blue-950/90 via-blue-900/90 to-blue-950/90 border border-amber-400/50 shadow-[0_8px_25px_rgba(0,0,0,0.45)]">
            <span className="h-[2px] w-6 bg-amber-400/70 rounded-full" />
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-[0.18em]">
              {TOURNAMENT.year}
            </span>
            <span className="h-[2px] w-6 bg-amber-400/70 rounded-full" />
          </div>

          {/* Key Event Pills */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-4xl">
            <div className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">
                  {tr('ದಿನಾಂಕ', 'Date')}
                </div>
                <div className="text-sm sm:text-base font-bold text-white leading-snug">
                  {tr(
                    `${TOURNAMENT.matchMonth} ${TOURNAMENT.matchDayNumber}, ${TOURNAMENT.matchWeekday}`,
                    `${TOURNAMENT.matchMonthEn} ${TOURNAMENT.matchDayNumber}, ${TOURNAMENT.matchWeekdayEn}`
                  )}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-blue-300" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">
                  {tr('ಸಮಯ', 'Time')}
                </div>
                <div className="text-sm sm:text-base font-bold text-white leading-snug">
                  {tr(TOURNAMENT.matchTimeText, TOURNAMENT.matchTimeTextEn)}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-3 text-left col-span-2 sm:col-span-1">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-slate-400 font-medium">
                  {tr('ಸ್ಥಳ', 'Venue')}
                </div>
                <div className="text-sm font-bold text-white leading-snug">
                  {tr(
                    `${TOURNAMENT.venueName}, ${TOURNAMENT.venuePlace}`,
                    `${TOURNAMENT.venueNameEn}, ${TOURNAMENT.venuePlaceEn}`
                  )}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-3 text-left col-span-2 sm:col-span-1">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">
                  {tr('ರಿಜಿಸ್ಟ್ರೇಷನ್ ಫೀಜ್', 'Entry Fee')}
                </div>
                <div className="text-sm sm:text-base font-extrabold text-amber-300 leading-snug">
                  {TOURNAMENT.feeDisplay}
                </div>
              </div>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#register"
              className="btn-gold btn-shimmer inline-flex items-center gap-2.5 px-7 sm:px-9 py-4 rounded-2xl text-base sm:text-lg font-extrabold"
            >
              <UserPlus className="w-5 h-5" />
              <span>{tr('ಈಗಲೇ ರಿಜಿಸ್ಟ್ರೇಷನ್ ಮಾಡಿ', 'Register Now')}</span>
            </a>

            <a
              href="#rules"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl text-sm sm:text-base font-bold text-white bg-white/8 hover:bg-white/14 border border-white/20 hover:border-amber-400/40 transition-all"
            >
              <ScrollText className="w-5 h-5 text-amber-300" />
              <span>{tr('ನಿಯಮಗಳನ್ನು ಓದಿ', 'Read Rules')}</span>
            </a>

            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl text-sm sm:text-base font-bold text-blue-200 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/35 transition-all cursor-pointer"
            >
              <ImageIcon className="w-5 h-5" />
              <span>{tr('ಪೋಸ್ಟರ್ ನೋಡಿ', 'View Poster')}</span>
            </button>
          </div>

          {/* Live Countdown Box */}
          <div className="mt-10 w-full max-w-2xl glass-gold rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs sm:text-sm font-bold text-amber-200 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                {tr(countdown.labelKn, countdown.labelEn)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-blue-950/90 border border-blue-400/30 text-blue-200">
                <Calendar className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {tr(
                    `ಕೊನೆಯ ದಿನಾಂಕ: ${TOURNAMENT.registrationDeadlineText}`,
                    `Deadline: ${TOURNAMENT.registrationDeadlineText}`
                  )}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {[
                { val: pad(countdown.days), kn: 'ದಿನ', en: 'Days' },
                { val: pad(countdown.hours), kn: 'ಗಂಟೆ', en: 'Hours' },
                { val: pad(countdown.minutes), kn: 'ನಿಮಿಷ', en: 'Minutes' },
                { val: pad(countdown.seconds), kn: 'ಸೆಕೆಂಡ್', en: 'Seconds' },
              ].map((item) => (
                <div
                  key={item.en}
                  className="rounded-2xl bg-[#040d28]/90 border border-amber-400/25 py-3 sm:py-4 px-2"
                >
                  <div className="font-display text-2xl sm:text-4xl font-extrabold text-amber-300 tabular-nums leading-none">
                    {item.val}
                  </div>
                  <div className="mt-1.5 text-[11px] sm:text-xs font-semibold text-slate-300">
                    {tr(item.kn, item.en)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
