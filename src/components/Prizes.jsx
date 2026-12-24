import { Trophy, Award } from 'lucide-react'
import { PRIZES } from '../config'
import { useLang } from '../context/LanguageContext'

const MEDAL_STYLES = {
  gold: {
    card: 'glass-gold md:-mt-6 md:scale-105 relative z-10',
    iconBg: 'from-yellow-200 via-amber-400 to-amber-600 shadow-[0_12px_36px_rgba(245,158,11,0.45)]',
    rankText: 'text-gold-gradient',
    pill: 'bg-amber-400/20 text-amber-200 border-amber-400/45',
    ring: 'border-amber-400/50',
  },
  silver: {
    card: 'glass-panel md:mt-6',
    iconBg: 'from-white via-slate-200 to-slate-400 shadow-[0_12px_30px_rgba(148,163,184,0.3)]',
    rankText: 'text-silver-gradient',
    pill: 'bg-slate-400/20 text-slate-200 border-slate-300/35',
    ring: 'border-slate-300/40',
  },
  bronze: {
    card: 'glass-panel md:mt-6',
    iconBg: 'from-orange-200 via-amber-500 to-orange-800 shadow-[0_12px_30px_rgba(217,119,6,0.3)]',
    rankText: 'text-bronze-gradient',
    pill: 'bg-orange-400/20 text-orange-200 border-orange-400/35',
    ring: 'border-orange-400/40',
  },
}

export default function Prizes() {
  const { tr } = useLang()

  return (
    <section id="prizes" className="py-16 sm:py-22 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="inline-block px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-xs font-bold mb-3">
            {tr('ಆಕರ್ಷಕ ಬಹುಮಾನಗಳು', 'Exciting Rewards')}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            {tr('ವಿಜೇತರ ', 'Winner ')}
            <span className="text-gold-gradient">{tr('ಬಹುಮಾನಗಳು', 'Prizes')}</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            {tr(
              'ಅತ್ಯುತ್ತಮ ಪ್ರದರ್ಶನ ನೀಡುವ ತಂಡಗಳಿಗೆ ಭವ್ಯ ನಗದು ಮತ್ತು ಶಾಶ್ವತ ಫಲಕಗಳು',
              'Grand cash prizes and permanent trophies for the top performing teams'
            )}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {PRIZES.map((prize) => {
            const st = MEDAL_STYLES[prize.medal]
            const Icon = prize.medal === 'gold' ? Trophy : Award
            return (
              <div
                key={prize.rankEn}
                className={`${st.card} rounded-3xl p-7 text-center flex flex-col items-center justify-center transition-transform duration-300 hover:-translate-y-1.5 ${
                  prize.medal === 'gold'
                    ? 'order-1 md:order-2'
                    : prize.medal === 'silver'
                    ? 'order-2 md:order-1'
                    : 'order-3'
                }`}
              >
                <span
                  className={`px-3.5 py-1 rounded-full text-xs font-bold border mb-6 ${st.pill}`}
                >
                  {tr(prize.badge, prize.badgeEn)}
                </span>

                <div
                  className={`w-24 h-24 rounded-full bg-gradient-to-br ${st.iconBg} flex items-center justify-center mb-6 ring-4 ring-white/10`}
                >
                  <Icon className="w-12 h-12 text-slate-950" strokeWidth={2.2} />
                </div>

                <h3 className={`font-display text-4xl sm:text-5xl font-extrabold mb-3 ${st.rankText}`}>
                  {tr(prize.rank, prize.rankEn)}
                </h3>

                <div
                  className={`w-full rounded-2xl border ${st.ring} bg-slate-950/45 py-3.5 px-4 text-sm sm:text-base font-bold text-white`}
                >
                  {tr(prize.reward, prize.rewardEn)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
