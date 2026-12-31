import { useEffect, useRef, useState } from 'react'
import { Sparkles, X, PartyPopper, ArrowDown, RotateCw, Calendar, Gavel, Trophy } from 'lucide-react'
import { TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'

const SEEN_KEY = 'kht_ny2027_seen_v1'
const SHOW_UNTIL_MS = new Date('2027-01-05T23:59:59+05:30').getTime()

const FIREWORK_PALETTES = [
  ['#fef08a', '#facc15', '#f59e0b', '#ffffff'],
  ['#93c5fd', '#3b82f6', '#38bdf8', '#ffffff'],
  ['#6ee7b7', '#10b981', '#fde047', '#ffffff'],
  ['#fda4af', '#f43f5e', '#fbbf24', '#ffffff'],
]

/**
 * Unique Top-Notch New Year 2027 Celebration Wish
 * - Sleek shimmering New Year ribbon bar
 * - One-time-per-session full-screen Canvas fireworks greeting card
 * - Zero impact on database or registration form!
 */
export default function NewYearWish() {
  const { tr } = useLang()
  const isNewYearWindow = Date.now() <= SHOW_UNTIL_MS
  const [open, setOpen] = useState(false)
  const [ribbonVisible, setRibbonVisible] = useState(isNewYearWindow)
  const canvasRef = useRef(null)
  const launchBurstRef = useRef(null)

  // Auto-open once per browser session during New Year week
  useEffect(() => {
    if (!isNewYearWindow) return
    try {
      if (!sessionStorage.getItem(SEEN_KEY)) {
        const id = setTimeout(() => {
          setOpen(true)
          sessionStorage.setItem(SEEN_KEY, '1')
        }, 450)
        return () => clearTimeout(id)
      }
    } catch {
      // ignore storage errors
    }
  }, [isNewYearWindow])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Silky 60fps HTML5 Canvas Fireworks inside the greeting modal
  useEffect(() => {
    if (!open) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const particles = []
    let rafId = null
    let running = true

    const spawnBurst = (cx, cy) => {
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)]
      const count = 46 + Math.floor(Math.random() * 26)
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25
        const speed = 1.8 + Math.random() * 5.2
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.8 + Math.random() * 2.6,
          color: palette[Math.floor(Math.random() * palette.length)],
        })
      }
    }

    const launchSalvo = () => {
      const spots = [
        [width * 0.22, height * 0.24],
        [width * 0.78, height * 0.22],
        [width * 0.5, height * 0.16],
        [width * 0.16, height * 0.52],
        [width * 0.84, height * 0.48],
      ]
      spots.forEach(([sx, sy], idx) => {
        setTimeout(() => {
          if (running) spawnBurst(sx + (Math.random() - 0.5) * 60, sy + (Math.random() - 0.5) * 40)
        }, idx * 240)
      })
    }

    launchBurstRef.current = launchSalvo
    launchSalvo()

    const autoTimer = setInterval(() => {
      if (running) {
        spawnBurst(width * (0.15 + Math.random() * 0.7), height * (0.14 + Math.random() * 0.42))
      }
    }, 1150)

    const render = () => {
      if (!running) return
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.055
        p.vx *= 0.985
        p.life -= p.decay
        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      rafId = requestAnimationFrame(render)
    }

    render()

    return () => {
      running = false
      clearInterval(autoTimer)
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      launchBurstRef.current = null
    }
  }, [open])

  const goToRegister = () => {
    setOpen(false)
    setTimeout(() => {
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
  }

  return (
    <>
      {/* Sleek Golden New Year 2027 Top Ribbon (cleared below fixed Navbar) */}
      {ribbonVisible && (
        <div className="relative z-40 pt-[68px] sm:pt-[74px] bg-gradient-to-r from-[#071538] via-[#1b3a80] to-[#071538] border-b border-amber-400/50 text-white no-print">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-center gap-2 sm:gap-3 text-center">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
            <span className="text-[11px] sm:text-sm font-extrabold tracking-wide text-amber-100 truncate">
              {tr(
                'ಹೊಸ ವರ್ಷ 2027 ರ ಹಾರ್ದಿಕ ಶುಭಾಶಯಗಳು! • ಬಿಲ್ಲಾಡಿ ಫ್ರೆಂಡ್ಸ್ ಬಿಲ್ಲಾಡಿ',
                'Happy New Year 2027! • Warm Wishes from Billadi Friends Billadi'
              )}
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer shadow"
            >
              <PartyPopper className="w-3 h-3" />
              <span>{tr('ಶುಭಾಶಯ', 'Celebrate')}</span>
            </button>
            <button
              type="button"
              onClick={() => setRibbonVisible(false)}
              aria-label="Dismiss"
              className="shrink-0 p-1 rounded-lg text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Luxury Fireworks New Year 2027 Card */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#020718]/88 backdrop-blur-md no-print"
          onClick={() => setOpen(false)}
        >
          {/* Live HTML5 Canvas Fireworks behind the card */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none fixed inset-0 w-full h-full z-0"
            aria-hidden="true"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 max-w-xl w-full overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-[#0e2a6d]/95 via-[#07163e]/96 to-[#03091f]/98 border-2 border-amber-400/75 p-6 sm:p-9 text-center shadow-[0_30px_100px_rgba(250,204,21,0.35)] animate-slide-up"
          >
            {/* Soft golden ambient glow */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-amber-400/20 blur-[90px]" />

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 space-y-4">
              {/* Top blessing */}
              <div className="text-[11px] sm:text-xs font-bold text-amber-200/90 tracking-wide">
                {TOURNAMENT.blessing}
              </div>

              {/* Sparkle pill */}
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-400/18 border border-amber-400/50 text-amber-200 text-xs font-black tracking-wider">
                <PartyPopper className="w-4 h-4 text-amber-300" />
                <span>
                  {tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)}
                </span>
              </div>

              {/* Monumental Glowing 2027 */}
              <div>
                <div className="font-display text-6xl sm:text-8xl font-black leading-none text-gold-gradient drop-shadow-[0_6px_28px_rgba(250,204,21,0.5)]">
                  2027
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1 leading-snug">
                  {tr(
                    'ಹೊಸ ವರ್ಷದ ಹಾರ್ದಿಕ ಶುಭಾಶಯಗಳು!',
                    'Happy New Year 2027!'
                  )}
                </h2>
              </div>

              {/* Heartfelt Volleyball-Themed Message */}
              <p className="text-xs sm:text-sm text-blue-100/95 leading-relaxed max-w-md mx-auto">
                {tr(
                  'ಈ ಹೊಸ ವರ್ಷವು ನಿಮ್ಮೆಲ್ಲರಿಗೂ ಉತ್ತಮ ಆರೋಗ್ಯ, ಅಪಾರ ಸಂತೋಷ ಮತ್ತು ಗೆಲುವಿನ ಹಾದಿಯನ್ನು ತರಲಿ. ಜಾನುವಾರುಕಟ್ಟೆಯ ಹೊನಲು ಬೆಳಕಿನ ವಾಲಿಬಾಲ್ ಮೈದಾನದಲ್ಲಿ ನಿಮ್ಮ ಆಟವನ್ನು ಕಾಣಲು ನಾವು ಕಾತುರದಿಂದ ಕಾಯುತ್ತಿದ್ದೇವೆ!',
                  'May this new year bring you victory, good health, and endless joy. We cannot wait to cheer your game under the floodlights at Januvarukatte!'
                )}
              </p>

              {/* Key Tournament Dates Strip */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { icon: Calendar, kn: 'ಕೊನೆಯ ದಿನಾಂಕ', en: 'Last Date', val: '05 Jan' },
                  { icon: Gavel, kn: 'ಬಿಡ್ಡಿಂಗ್', en: 'Auction', val: '11 Jan' },
                  { icon: Trophy, kn: 'ಪಂದ್ಯಾಟ', en: 'Match Day', val: '16 Jan' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.en}
                      className="rounded-2xl bg-[#040d28]/85 border border-amber-400/25 py-2.5 px-2"
                    >
                      <Icon className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                      <div className="font-display text-base sm:text-lg font-black text-white leading-none">
                        {item.val}
                      </div>
                      <div className="text-[10px] font-bold text-slate-300 mt-1">
                        {tr(item.kn, item.en)}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={goToRegister}
                  className="btn-gold btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-black cursor-pointer shadow-xl"
                >
                  <ArrowDown className="w-4 h-4" />
                  <span>{tr('ರಿಜಿಸ್ಟ್ರೇಷನ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ', 'Continue to Registration')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => launchBurstRef.current?.()}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-amber-400/35 text-xs sm:text-sm font-extrabold text-amber-200 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{tr('ಪಟಾಕಿ ಮತ್ತೆ', 'Replay Fireworks')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
