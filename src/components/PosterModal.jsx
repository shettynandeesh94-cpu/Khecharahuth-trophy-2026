import { X, Download } from 'lucide-react'
import { TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'

export default function PosterModal({ open, onClose }) {
  const { tr } = useLang()
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-4 no-print"
      onClick={onClose}
    >
      <div
        className="relative max-w-2xl w-full glass-gold rounded-3xl p-3 sm:p-4 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-2 pb-3">
          <h3 className="font-display text-lg font-extrabold text-amber-300">
            {tr('ಅಧಿಕೃತ ಪಂದ್ಯಾಟದ ಪೋಸ್ಟರ್', 'Official Tournament Poster')}
          </h3>
          <div className="flex items-center gap-2">
            <a
              href={TOURNAMENT.posterImage}
              download="khecharahuta-trophy-2027-poster.jpg"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{tr('ಡೌನ್‌ಲೋಡ್', 'Download')}</span>
            </a>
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
        <div className="overflow-auto max-h-[78vh] rounded-2xl bg-slate-950">
          <img
            src={TOURNAMENT.posterImage}
            alt={tr('ಖೇಚರಾಹುತ ಟ್ರೋಫಿ 2027 ಪೋಸ್ಟರ್', 'Khecharahuta Trophy 2027 Poster')}
            className="w-full h-auto block mx-auto"
          />
        </div>
      </div>
    </div>
  )
}
