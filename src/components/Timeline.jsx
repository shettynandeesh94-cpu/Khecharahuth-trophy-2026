import { ClipboardCheck, Gavel, Trophy } from 'lucide-react'
import { TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'

const STEPS = [
  {
    stepKn: 'ಹಂತ 1',
    stepEn: 'Step 1',
    titleKn: 'ರಿಜಿಸ್ಟ್ರೇಷನ್ ಕೊನೆಯ ದಿನಾಂಕ',
    titleEn: 'Registration Deadline',
    dateKn: TOURNAMENT.registrationDeadlineText,
    dateEn: TOURNAMENT.registrationDeadlineText,
    timeKn: 'ರಾತ್ರಿ 11:59 ರೊಳಗೆ',
    timeEn: 'Before 11:59 PM',
    descKn: 'ಎಲ್ಲಾ ಆಸಕ್ತ ಆಟಗಾರರು ₹100/- ಶುಲ್ಕದೊಂದಿಗೆ ಆನ್‌ಲೈನ್ ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಬೇಕು.',
    descEn: 'All interested players must complete online registration with the ₹100/- entry fee.',
    icon: ClipboardCheck,
    accent: 'from-blue-500 to-cyan-400',
  },
  {
    stepKn: 'ಹಂತ 2',
    stepEn: 'Step 2',
    titleKn: 'ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ (ಹರಾಜು)',
    titleEn: 'Player Bidding (Auction)',
    dateKn: TOURNAMENT.biddingDateText,
    dateEn: TOURNAMENT.biddingDateText,
    timeKn: TOURNAMENT.biddingTimeText,
    timeEn: TOURNAMENT.biddingTimeTextEn,
    descKn: 'ನೋಂದಾಯಿತ ಆಟಗಾರರನ್ನು ತಂಡಗಳಿಗೆ ಬಿಡ್ಡಿಂಗ್ ಮಾದರಿಯಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಲಾಗುವುದು.',
    descEn: 'Registered players will be drafted into teams through the auction bidding process.',
    icon: Gavel,
    accent: 'from-amber-400 to-orange-500',
  },
  {
    stepKn: 'ಹಂತ 3',
    stepEn: 'Step 3',
    titleKn: 'ಪಂದ್ಯಾಟದ ದಿನ',
    titleEn: 'Tournament Day',
    dateKn: `${TOURNAMENT.matchDayNumber} ${TOURNAMENT.matchMonth} ${TOURNAMENT.year}`,
    dateEn: `${TOURNAMENT.matchDayNumber} ${TOURNAMENT.matchMonthEn} ${TOURNAMENT.year}`,
    timeKn: `${TOURNAMENT.matchWeekday} • ${TOURNAMENT.matchTimeText}`,
    timeEn: `${TOURNAMENT.matchWeekdayEn} • ${TOURNAMENT.matchTimeTextEn}`,
    descKn: `${TOURNAMENT.venueFull} ಮೈದಾನದಲ್ಲಿ ಹೊನಲು ಬೆಳಕಿನ ಭವ್ಯ ಪಂದ್ಯಾಟ.`,
    descEn: `Grand floodlight league matches at ${TOURNAMENT.venueFullEn}.`,
    icon: Trophy,
    accent: 'from-emerald-400 to-teal-500',
  },
]

export default function Timeline() {
  const { tr } = useLang()

  return (
    <section id="schedule" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-200 text-xs font-bold mb-3">
            {tr('ಪ್ರಮುಖ ದಿನಾಂಕಗಳು', 'Key Dates')}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            {tr('ಪಂದ್ಯಾಟದ ', 'Tournament ')}
            <span className="text-gold-gradient">{tr('ವೇಳಾಪಟ್ಟಿ', 'Schedule')}</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 relative">
          <div className="hidden md:block absolute top-14 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-blue-500/40 via-amber-400/60 to-emerald-400/40" />

          {STEPS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.stepEn}
                className="relative glass-panel rounded-3xl p-6 sm:p-7 hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.accent} flex items-center justify-center shadow-lg`}
                  >
                    <Icon className="w-7 h-7 text-slate-950" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/8 border border-white/15 text-xs font-bold text-amber-300">
                    {tr(item.stepKn, item.stepEn)}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-white mb-2">
                  {tr(item.titleKn, item.titleEn)}
                </h3>
                <div className="font-display text-2xl font-extrabold text-amber-300">
                  {tr(item.dateKn, item.dateEn)}
                </div>
                <div className="text-xs font-semibold text-blue-200 mb-3">
                  {tr(item.timeKn, item.timeEn)}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {tr(item.descKn, item.descEn)}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
