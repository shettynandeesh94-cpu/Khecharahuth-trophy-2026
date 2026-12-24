import { MapPin, Phone, MessageCircle, ExternalLink, UserPlus, ShieldCheck } from 'lucide-react'
import { TOURNAMENT } from '../config'
import { useLang } from '../context/LanguageContext'
import Emblem from './Emblem'

export default function ContactFooter({ onOpenAdmin }) {
  const { lang, tr } = useLang()

  const whatsappUrl = `https://wa.me/${TOURNAMENT.contactWhatsappCountry}?text=${encodeURIComponent(
    lang === 'en'
      ? `Hello, I need information about registering for ${TOURNAMENT.titleEn} ${TOURNAMENT.year} Volleyball Tournament.`
      : `ನಮಸ್ಕಾರ, ${TOURNAMENT.title} ${TOURNAMENT.year} ವಾಲಿಬಾಲ್ ಪಂದ್ಯಾಟದ ನೋಂದಣಿ ಬಗ್ಗೆ ಮಾಹಿತಿ ಬೇಕಿತ್ತು.`
  )}`

  return (
    <>
      <section id="contact" className="py-16 sm:py-20 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-gold rounded-3xl p-6 sm:p-10">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/35 text-amber-300 text-xs font-bold mb-3">
                  {tr('ಸ್ಥಳ ಮತ್ತು ಸಂಪರ್ಕ', 'Venue & Contact')}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-4">
                  {tr('ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ', 'For More Details, ')}
                  <span className="text-gold-gradient">{tr('ಸಂಪರ್ಕಿಸಿ', 'Contact Us')}</span>
                </h2>

                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-400/35 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-blue-300" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 font-semibold">
                        {tr('ಪಂದ್ಯಾಟದ ಸ್ಥಳ', 'Tournament Venue')}
                      </div>
                      <div className="text-base font-extrabold text-white">
                        {tr(TOURNAMENT.venueName, TOURNAMENT.venueNameEn)}
                      </div>
                      <div className="text-sm font-semibold text-amber-200">
                        {tr(TOURNAMENT.venuePlace, TOURNAMENT.venuePlaceEn)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-emerald-300" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 font-semibold">
                        {tr('ರಿಜಿಸ್ಟ್ರೇಷನ್ ಸಹಾಯವಾಣಿ / ವಾಟ್ಸಾಪ್', 'Registration Helpline / WhatsApp')}
                      </div>
                      <div className="font-display text-2xl font-extrabold text-amber-300 tracking-wide">
                        {TOURNAMENT.contactPhone}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{tr('ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಸಂದೇಶ ಕಳುಹಿಸಿ', 'Message on WhatsApp')}</span>
                </a>

                <a
                  href={`tel:+91${TOURNAMENT.contactPhone}`}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-blue-600/30 hover:bg-blue-600/45 border border-blue-400/40 text-white font-bold text-base transition-all"
                >
                  <Phone className="w-5 h-5 text-blue-300" />
                  <span>{tr('ನೇರವಾಗಿ ಕರೆ ಮಾಡಿ', 'Call Directly')}</span>
                </a>

                <a
                  href={TOURNAMENT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-slate-100 font-bold text-sm transition-all"
                >
                  <ExternalLink className="w-4 h-4 text-amber-300" />
                  <span>{tr('ಗೂಗಲ್ ಮ್ಯಾಪ್‌ನಲ್ಲಿ ಮಾರ್ಗ ನೋಡಿ', 'Open in Google Maps')}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#030716]/90 pb-24 sm:pb-8 pt-10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <Emblem className="w-10 h-10" />
            <div>
              <div className="font-display font-extrabold text-lg text-gold-gradient leading-none">
                {tr(TOURNAMENT.title, TOURNAMENT.titleEn)} {TOURNAMENT.year}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)} •{' '}
                {tr(TOURNAMENT.venuePlace, TOURNAMENT.venuePlaceEn)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
            <span>
              © {TOURNAMENT.year} {tr(TOURNAMENT.organizer, TOURNAMENT.organizerEn)}
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-amber-300/80 hover:text-amber-300 font-semibold cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{tr('ಸಂಘಟಕರ ಪುಟ', 'Organizer Panel')}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom CTA */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-gradient-to-t from-[#040a1d] via-[#040a1d]/95 to-transparent no-print">
        <div className="flex items-center gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={tr('ವಾಟ್ಸಾಪ್ ಸಂಪರ್ಕ', 'WhatsApp Contact')}
            className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg"
          >
            <MessageCircle className="w-6 h-6" />
          </a>
          <a
            href="#register"
            className="btn-gold flex-1 h-12 rounded-2xl inline-flex items-center justify-center gap-2 font-extrabold text-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>
              {tr('ಈಗಲೇ ನೋಂದಾಯಿಸಿ', 'Register Now')} • {TOURNAMENT.feeDisplay}
            </span>
          </a>
        </div>
      </div>
    </>
  )
}
