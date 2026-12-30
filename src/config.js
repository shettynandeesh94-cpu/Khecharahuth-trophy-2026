/**
 * ಖೇಚರಾಹುತ ಟ್ರೋಫಿ 2027 — ಕೇಂದ್ರ ಸಂರಚನಾ ಫೈಲ್ (Tournament Configuration)
 *
 * ಪಂದ್ಯಾಟದ ಯಾವುದೇ ಮಾಹಿತಿ, UPI ID, ಫೋನ್ ಸಂಖ್ಯೆ ಅಥವಾ ದಿನಾಂಕ ಬದಲಾಯಿಸಲು
 * ಈ ಒಂದೇ ಫೈಲ್ ಅನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿದರೆ ಸಾಕು.
 */

export const TOURNAMENT = {
  blessing: '॥ಶ್ರೀ ಮಹಾಗಣಪತಿ ಖೇಚರಾಹುತ ಪ್ರಸನ್ನ॥',
  blessingEn: '|| Sri Mahaganapathi Khecharahuta Prasanna ||',
  organizer: 'ಬಿಲ್ಲಾಡಿ ಫ್ರೆಂಡ್ಸ್ ಬಿಲ್ಲಾಡಿ',
  organizerEn: 'Billadi Friends Billadi',
  auspices: 'ಇವರ ಆಶ್ರಯದಲ್ಲಿ',
  auspicesEn: 'Hosted by',
  subtitle: 'ಹೊನಲು ಬೆಳಕಿನ ಲೀಗ್ ಮಾದರಿಯ ವಾಲಿಬಾಲ್ ಪಂದ್ಯಾಟ',
  subtitleEn: 'Floodlight League-Style Volleyball Tournament',
  title: 'ಖೇಚರಾಹುತ ಟ್ರೋಫಿ',
  titleEn: 'Khecharahuta Trophy',
  year: '2027',
  feeAmount: 100,
  feeDisplay: '₹100/-',

  // ದಿನಾಂಕಗಳು (ISO format - IST +05:30)
  registrationOpenISO: '2026-12-25T01:52:00+05:30',
  registrationOpenText: '25-12-2026 • ಬೆಳಿಗ್ಗೆ 1:52',
  registrationOpenTextEn: '25-12-2026 • 1:52 AM',

  // DEMO auto-close test (10:42 PM IST today) — will switch back to '2027-01-05T23:59:59+05:30' after check
  registrationDeadlineISO: '2026-12-30T22:42:00+05:30',
  registrationDeadlineText: '05-01-2027',

  biddingDateISO: '2027-01-11T17:00:00+05:30',
  biddingDateText: '11-01-2027',
  biddingTimeText: 'ಸಂಜೆ 5:00 ಗಂಟೆಗೆ',
  biddingTimeTextEn: '5:00 PM',

  matchDateISO: '2027-01-16T20:30:00+05:30',
  matchDayNumber: '16',
  matchMonth: 'ಜನವರಿ',
  matchMonthEn: 'January',
  matchWeekday: 'ಶನಿವಾರ',
  matchWeekdayEn: 'Saturday',
  matchDateText: '16-01-2027',
  matchTimeText: 'ಸಂಜೆ 8:30ಕ್ಕೆ',
  matchTimeTextEn: '8:30 PM',

  // ಸ್ಥಳ
  venueName: 'ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ',
  venueNameEn: 'Higher Primary School',
  venuePlace: 'ಜಾನುವಾರುಕಟ್ಟೆ',
  venuePlaceEn: 'Januvarukatte',
  venueFull: 'ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ, ಜಾನುವಾರುಕಟ್ಟೆ',
  venueFullEn: 'Higher Primary School, Januvarukatte',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Government+Higher+Primary+School+Januvarukatte+Billadi',

  // ಸಂಪರ್ಕ ಸಂಖ್ಯೆಗಳು (ಮಾಹಿತಿಗಾಗಿ & ವಾಟ್ಸಾಪ್ ನೋಂದಣಿ)
  contactPhone: '9611176587',
  contactWhatsappCountry: '919611176587',
  contacts: [
    {
      name: 'ವಿಲಾಸ್',
      nameEn: 'Vilas',
      phone: '9743321614',
      whatsappCountry: '919743321614',
    },
    {
      name: 'ಅನುಷ್',
      nameEn: 'Anush',
      phone: '8971815994',
      whatsappCountry: '918971815994',
    },
    {
      name: 'ನಿತಿನ್',
      nameEn: 'Nithin',
      phone: '9611176587',
      whatsappCountry: '919611176587',
    },
  ],

  // ಪಾವತಿ ವಿವರಗಳು
  paymentPayeeName: 'Vilas Shetty',
  paymentUpiId: 'vs5069657-1@okhdfcbank',
  paymentQrImage: '/assets/payment-qr.png',
  posterImage: '/assets/poster.jpg',

  // ಆಫ್‌ಲೈನ್/ಡೆಮೋ ಮೋಡ್‌ಗೆ ಮಾತ್ರ ಸಂಘಟಕರ ಪಾಸ್‌ವರ್ಡ್.
  demoAdminPasscode: 'billadi2027',
}

export const PRIZES = [
  {
    rank: 'ದ್ವಿತೀಯ',
    rankEn: '2nd Prize',
    medal: 'silver',
    order: 1,
    reward: 'ನಗದು ಮತ್ತು ಶಾಶ್ವತ ಫಲಕ',
    rewardEn: 'Cash Prize & Trophy',
    badge: 'ರನ್ನರ್ ಅಪ್',
    badgeEn: 'Runner-Up',
  },
  {
    rank: 'ಪ್ರಥಮ',
    rankEn: '1st Prize',
    medal: 'gold',
    order: 2,
    reward: 'ನಗದು ಮತ್ತು ಶಾಶ್ವತ ಫಲಕ',
    rewardEn: 'Cash Prize & Trophy',
    badge: 'ಚಾಂಪಿಯನ್',
    badgeEn: 'Champion',
  },
  {
    rank: 'ತೃತೀಯ',
    rankEn: '3rd Prize',
    medal: 'bronze',
    order: 3,
    reward: 'ಶಾಶ್ವತ ಫಲಕ',
    rewardEn: 'Permanent Trophy',
    badge: 'ತೃತೀಯ ಸ್ಥಾನ',
    badgeEn: 'Third Place',
  },
]

export const RULES = [
  {
    id: 1,
    title: 'ಪಂದ್ಯಾಟದ ಮಾದರಿ',
    titleEn: 'Tournament Format',
    text: 'ಬಿಡ್ಡಿಂಗ್ ಮಾದರಿಯ ಹೊನಲುಬೆಳಕಿನ ಪಂದ್ಯಾಟವಾಗಿರುತ್ತದೆ.',
    textEn: 'This is a floodlight volleyball tournament conducted in a bidding (auction) format.',
    icon: 'zap',
  },
  {
    id: 2,
    title: 'ಭಾಗವಹಿಸುವ ಅರ್ಹತೆ',
    titleEn: 'Eligibility',
    text: 'ಬಿಲ್ಲಾಡಿ ಗ್ರಾಮ ಪಂಚಾಯತ್ ವ್ಯಾಪ್ತಿಯ ಮತ್ತು ಆಹ್ವಾನಿತ ಆಟಗಾರರು ಬಿಡ್ಡಿಂಗ್‌ನಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಬಹುದು.',
    textEn: 'Players from Billadi Gram Panchayat limits and invited players may participate in bidding.',
    icon: 'users',
  },
  {
    id: 3,
    title: 'ಕಡ್ಡಾಯ ನೋಂದಣಿ',
    titleEn: 'Mandatory Registration',
    text: 'ಬಿಡ್ಡಿಂಗ್‌ನಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳುವ ಆಟಗಾರರು ಕಡ್ಡಾಯವಾಗಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ರಿಜಿಸ್ಟ್ರೇಷನ್ ಮಾಡಿಕೊಳ್ಳಬೇಕು.',
    textEn: 'All players taking part in the bidding must register online in advance.',
    icon: 'clipboard',
  },
  {
    id: 4,
    title: 'ನೋಂದಣಿ ಶುಲ್ಕ',
    titleEn: 'Registration Fee',
    text: 'ರಿಜಿಸ್ಟ್ರೇಷನ್ ಫೀಜ್ - ₹100/- ಆಗಿರುತ್ತದೆ.',
    textEn: 'The registration fee is ₹100/- per player.',
    icon: 'wallet',
  },
  {
    id: 5,
    title: 'ಶುಲ್ಕ ಮರುಪಾವತಿ ಭರವಸೆ',
    titleEn: 'Refund Guarantee',
    text: 'ಬಿಡ್ಡಿಂಗ್‌ನಲ್ಲಿ ಹರಾಜಾಗದ ಆಟಗಾರರ ರಿಜಿಸ್ಟ್ರೇಷನ್ ಫೀಜ್ ಅನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗುವುದು.',
    textEn: 'The ₹100/- registration fee will be fully refunded to players who remain unsold in the auction.',
    icon: 'shield',
    highlight: true,
  },
  {
    id: 6,
    title: 'ರಿಜಿಸ್ಟ್ರೇಷನ್ ಕೊನೆಯ ದಿನಾಂಕ',
    titleEn: 'Registration Deadline',
    text: 'ರಿಜಿಸ್ಟ್ರೇಷನ್ ಕೊನೆಯ ದಿನಾಂಕ: 05-01-2027.',
    textEn: 'Last date to register: 05-01-2027.',
    icon: 'calendar',
  },
  {
    id: 7,
    title: 'ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ',
    titleEn: 'Bidding Date & Time',
    text: 'ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ: 11-01-2027 (ಸಂಜೆ 5:00 ಗಂಟೆಗೆ).',
    textEn: 'Player bidding (auction) date: 11-01-2027 at 5:00 PM.',
    icon: 'gavel',
  },
]

export const PLAYER_CATEGORIES = [
  {
    value: 'ಬಿಲ್ಲಾಡಿ ಗ್ರಾಮ ಪಂಚಾಯತ್ ವ್ಯಾಪ್ತಿ',
    labelEn: 'Billadi Gram Panchayat Area',
    shortLabel: 'ಬಿಲ್ಲಾಡಿ ಗ್ರಾ.ಪಂ. ವ್ಯಾಪ್ತಿ',
    shortLabelEn: 'Billadi GP Area',
    description: 'ಬಿಲ್ಲಾಡಿ ಗ್ರಾಮ ಪಂಚಾಯತ್ ವ್ಯಾಪ್ತಿಯ ಸ್ಥಳೀಯ ಆಟಗಾರರು',
    descriptionEn: 'Local players from Billadi Gram Panchayat limits',
  },
]

export const PLAYING_POSITIONS = [
  {
    value: 'ಅಟ್ಯಾಕರ್ (ಸ್ಪೈಕರ್)',
    labelEn: 'Attacker (Spiker)',
    shortLabel: 'ಅಟ್ಯಾಕರ್',
    shortLabelEn: 'Attacker',
    subtitle: 'ಸ್ಪೈಕರ್ / ಆಕ್ರಮಣಕಾರಿ ಆಟಗಾರ',
    subtitleEn: 'Spiker / Offensive Player',
  },
  {
    value: 'ಸೆಟ್ಟರ್',
    labelEn: 'Setter',
    shortLabel: 'ಸೆಟ್ಟರ್',
    shortLabelEn: 'Setter',
    subtitle: 'ಆಟ ನಿರ್ಮಾಪಕ / ಪಾಸ್‌ಮೇಕರ್',
    subtitleEn: 'Playmaker / Pass Maker',
  },
  {
    value: 'ಲಿಬೆರೊ (ಡಿಫೆಂಡರ್)',
    labelEn: 'Libero (Defender)',
    shortLabel: 'ಲಿಬೆರೊ',
    shortLabelEn: 'Libero',
    subtitle: 'ರಕ್ಷಣಾ ತಜ್ಞ / ಪಿಕಪ್ ಆಟಗಾರ',
    subtitleEn: 'Defensive Specialist / Pickup',
  },
  {
    value: 'ಆಲ್-ರೌಂಡರ್',
    labelEn: 'All-Rounder',
    shortLabel: 'ಆಲ್-ರೌಂಡರ್',
    shortLabelEn: 'All-Rounder',
    subtitle: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳಲ್ಲಿ ಸಮರ್ಥ ಆಟಗಾರ',
    subtitleEn: 'Versatile Across All Roles',
  },
]

export const QUICK_VILLAGES = []

export const STATUS_META = {
  pending: {
    label: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ',
    labelEn: 'Pending',
    className: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  },
  approved: {
    label: 'ದೃಢೀಕೃತ',
    labelEn: 'Approved',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  },
  rejected: {
    label: 'ತಿರಸ್ಕೃತ',
    labelEn: 'Rejected',
    className: 'bg-rose-500/15 text-rose-300 border-rose-400/35',
  },
  refunded: {
    label: 'ಮರುಪಾವತಿಸಲಾಗಿದೆ',
    labelEn: 'Refunded',
    className: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
  },
  deleted: {
    label: 'ಅಳಿಸಲಾಗಿದೆ',
    labelEn: 'Deleted',
    className: 'bg-slate-500/20 text-slate-300 border-slate-400/40',
  },
}

// Helper getters for displaying canonical stored Kannada DB values in either language
export function getCategoryLabel(value, lang) {
  const found = PLAYER_CATEGORIES.find((c) => c.value === value)
  if (!found) return value
  return lang === 'en' ? found.labelEn : found.value
}

export function getPositionLabel(value, lang) {
  const found = PLAYING_POSITIONS.find((p) => p.value === value)
  if (!found) return value
  return lang === 'en' ? found.labelEn : found.value
}

export function getStatusLabel(status, lang) {
  const meta = STATUS_META[status] || STATUS_META.pending
  return lang === 'en' ? meta.labelEn : meta.label
}
