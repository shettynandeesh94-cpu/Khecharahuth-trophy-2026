import { useEffect, useState } from 'react'
import { Menu, X, ShieldCheck, UserPlus, Languages, Sun, Moon } from 'lucide-react'
import { TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import Emblem from './Emblem'

const NAV_LINKS = [
  { href: '#home', kn: 'ಮುಖಪುಟ', en: 'Home' },
  { href: '#schedule', kn: 'ವೇಳಾಪಟ್ಟಿ', en: 'Schedule' },
  { href: '#prizes', kn: 'ಬಹುಮಾನಗಳು', en: 'Prizes' },
  { href: '#rules', kn: 'ನಿಯಮಗಳು', en: 'Rules' },
]

export default function Navbar({ onOpenAdmin }) {
  const { lang, setLang, tr } = useLang()
  const { isLight, toggleTheme } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 no-print ${
        scrolled
          ? 'bg-[#040b1f]/90 backdrop-blur-xl border-b border-amber-400/20 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#040b1f]/85 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="h-[72px] flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <a href="#home" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <Emblem className="w-9 h-9 sm:w-11 sm:h-11 transition-transform duration-300 group-hover:scale-105" />
            <div className="leading-tight">
              <div className="font-display font-extrabold text-sm sm:text-lg text-gold-gradient tracking-tight">
                {tr(TOURNAMENT.title, TOURNAMENT.titleEn)}
              </div>
              <div className="text-[10px] sm:text-xs text-blue-200/80 font-medium">
                {tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)}
              </div>
            </div>
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label={tr('ಮುಖ್ಯ ಮೆನು', 'Main Menu')}>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-200 hover:text-amber-300 hover:bg-white/5 transition-colors"
              >
                {tr(link.kn, link.en)}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language Switcher Pill */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 rounded-xl bg-white/8 border border-amber-400/30 shrink-0"
            >
              <Languages className="hidden sm:block w-3.5 h-3.5 text-amber-300 ml-1.5 mr-1" />
              <button
                type="button"
                onClick={() => setLang('kn')}
                className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                  lang === 'kn'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-200 hover:text-amber-200'
                }`}
              >
                ಕನ್ನಡ
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-200 hover:text-amber-200'
                }`}
              >
                EN
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={
                isLight
                  ? tr('ಡಾರ್ಕ್ ಥೀಮ್‌ಗೆ ಬದಲಾಯಿಸಿ', 'Switch to Dark Theme')
                  : tr('ಲೈಟ್ ಥೀಮ್‌ಗೆ ಬದಲಾಯಿಸಿ', 'Switch to Light Theme')
              }
              aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              className="p-2 rounded-xl bg-white/8 hover:bg-white/14 border border-amber-400/30 text-amber-300 transition-all cursor-pointer shrink-0"
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              title={tr('ಸಂಘಟಕರ ವಿಭಾಗ', 'Organizer Panel')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/40 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>{tr('ಸಂಘಟಕರು', 'Organizer')}</span>
            </button>

            <a
              href="#register"
              className="btn-gold hidden sm:inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>{tr('ನೋಂದಣಿ', 'Register')}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={tr('ಮೆನು ತೆರೆಯಿರಿ', 'Toggle Menu')}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-amber-300 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#05102b]/98 backdrop-blur-xl border-b border-amber-400/20 px-4 py-4 animate-slide-up">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-4 py-3 rounded-xl text-sm font-semibold text-slate-100 hover:bg-white/10 hover:text-amber-300 transition-colors"
              >
                {tr(link.kn, link.en)}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenAdmin()
              }}
              className="mt-2 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-amber-300 bg-amber-400/10 border border-amber-400/25 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{tr('ಸಂಘಟಕರ ವಿಭಾಗ', 'Organizer Panel')}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
