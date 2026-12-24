export default function Emblem({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 180 180"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ಖೇಚರಾಹುತ ಟ್ರೋಫಿ ಲೋಗೋ"
    >
      <defs>
        <linearGradient id="goldEmblem" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="blueBall" x1="50" y1="50" x2="130" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(250,204,21,0.4)" />
          <stop offset="100%" stopColor="rgba(250,204,21,0)" />
        </radialGradient>
      </defs>

      <circle cx="90" cy="90" r="84" fill="url(#coreGlow)" />
      {/* Outer champion shield ring */}
      <circle cx="90" cy="90" r="76" fill="#061433" stroke="url(#goldEmblem)" strokeWidth="5" />
      <circle cx="90" cy="90" r="66" stroke="rgba(250,204,21,0.35)" strokeWidth="1.5" strokeDasharray="6 6" />

      {/* Crown / Trophy top */}
      <path
        d="M66 36h48l-4 22c-2 10-10 17-20 17s-18-7-20-17l-4-22Z"
        fill="url(#goldEmblem)"
      />
      <path d="M64 41H52c0 12 6 19 15 20M116 41h12c0 12-6 19-15 20" stroke="url(#goldEmblem)" strokeWidth="4" strokeLinecap="round" />

      {/* Volleyball */}
      <circle cx="90" cy="108" r="39" fill="#f8fafc" stroke="url(#goldEmblem)" strokeWidth="4" />
      {/* Blue & gold volleyball panels */}
      <path d="M55 92c18-10 42-10 70 0a39 39 0 0 0-70 0Z" fill="url(#blueBall)" />
      <path d="M55 124c18 10 42 10 70 0a39 39 0 0 1-70 0Z" fill="url(#goldEmblem)" />
      <path d="M90 69c-14 18-14 60 0 78" stroke="#07153a" strokeWidth="3.5" />
      <path d="M53 102c22-12 52-12 74 0" stroke="#07153a" strokeWidth="3.5" />
      <path d="M57 121c20-8 46-8 66 0" stroke="#07153a" strokeWidth="3.5" />

      {/* Accent stars */}
      <path d="M35 88l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z" fill="#fde047" />
      <path d="M145 88l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z" fill="#fde047" />
    </svg>
  )
}
