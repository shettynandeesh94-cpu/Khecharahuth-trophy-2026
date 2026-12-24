import { Zap, Users, ClipboardList, Wallet, ShieldCheck, Calendar, Gavel, BadgeCheck } from 'lucide-react'
import { RULES, TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'

const ICONS = {
  zap: Zap,
  users: Users,
  clipboard: ClipboardList,
  wallet: Wallet,
  shield: ShieldCheck,
  calendar: Calendar,
  gavel: Gavel,
}

export default function Rules() {
  const { tr } = useLang()

  return (
    <section id="rules" className="py-16 sm:py-22 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs font-bold mb-3">
            {tr('ಕಡ್ಡಾಯವಾಗಿ ಓದಿ', 'Must Read')}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            {tr('ವಿಶೇಷ ಸೂಚನೆ ಮತ್ತು ', 'Special Notices & ')}
            <span className="text-gold-gradient">{tr('ನಿಯಮಗಳು', 'Rules')}</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            {tr(
              'ಪಂದ್ಯಾಟದ ಎಲ್ಲಾ ನಿಯಮಗಳು ಹಾಗೂ ಬಿಡ್ಡಿಂಗ್ ಷರತ್ತುಗಳು',
              'Official tournament rules and bidding conditions'
            )}
          </p>
        </div>

        {/* Refund guarantee spotlight */}
        <div className="glass-gold rounded-3xl p-5 sm:p-6 mb-8 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 rounded-2xl bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <BadgeCheck className="w-8 h-8 text-emerald-300" />
          </div>
          <div className="flex-1">
            <div className="text-base sm:text-lg font-extrabold text-emerald-300">
              {tr('100% ಶುಲ್ಕ ಮರುಪಾವತಿ ಭರವಸೆ', '100% Fee Refund Guarantee')}
            </div>
            <p className="text-sm sm:text-base text-slate-100 mt-0.5">
              {tr(
                `ಬಿಡ್ಡಿಂಗ್‌ನಲ್ಲಿ ಹರಾಜಾಗದ ಆಟಗಾರರ ರಿಜಿಸ್ಟ್ರೇಷನ್ ಫೀಜ್ (${TOURNAMENT.feeDisplay}) ಅನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಹಿಂತಿರುಗಿಸಲಾಗುವುದು.`,
                `The ${TOURNAMENT.feeDisplay} registration fee will be fully refunded to players who go unsold in the auction.`
              )}
            </p>
          </div>
          <a
            href="#register"
            className="btn-gold px-5 py-2.5 rounded-xl text-sm font-bold shrink-0"
          >
            {tr('ನೋಂದಣಿ ಮಾಡಿ', 'Register')}
          </a>
        </div>

        {/* All 7 official rules */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {RULES.map((rule) => {
            const Icon = ICONS[rule.icon] || Zap
            return (
              <div
                key={rule.id}
                className={`rounded-2xl p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 ${
                  rule.highlight
                    ? 'glass-gold border-emerald-400/40'
                    : 'glass-panel hover:border-amber-400/35'
                } ${rule.id === 7 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                        rule.highlight
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                          : 'bg-amber-400/15 border-amber-400/35 text-amber-300'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center justify-center shadow">
                      {rule.id}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-amber-300 mb-1.5">
                      {tr(rule.title, rule.titleEn)}
                    </h3>
                    <p className="text-sm sm:text-[15px] font-semibold text-slate-100 leading-relaxed">
                      {tr(rule.text, rule.textEn)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
