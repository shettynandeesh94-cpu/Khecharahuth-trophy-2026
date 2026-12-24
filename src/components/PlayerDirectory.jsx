import { useMemo, useState } from 'react'
import { Search, Users, MapPin, Volleyball, UserPlus } from 'lucide-react'
import { PLAYING_POSITIONS, STATUS_META } from '../config'

export default function PlayerDirectory({ players, loading }) {
  const [query, setQuery] = useState('')
  const [positionFilter, setPositionFilter] = useState('ಎಲ್ಲಾ')

  const stats = useMemo(() => {
    const pendingCount = players.filter((p) => p.status === 'pending').length
    const approvedCount = players.filter((p) => p.status === 'approved').length
    return { total: players.length, pendingCount, approvedCount }
  }, [players])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return players.filter((p) => {
      const matchQuery =
        !q ||
        String(p.full_name || '').toLowerCase().includes(q) ||
        String(p.village || '').toLowerCase().includes(q) ||
        String(p.reg_code || '').toLowerCase().includes(q)
      const matchPos = positionFilter === 'ಎಲ್ಲಾ' || p.position === positionFilter
      return matchQuery && matchPos
    })
  }, [players, query, positionFilter])

  return (
    <section id="players" className="py-16 sm:py-22 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="inline-block px-3.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-200 text-xs font-bold mb-3">
            ಲೈವ್ ಬಿಡ್ಡಿಂಗ್ ಪಟ್ಟಿ
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            ನೋಂದಾಯಿತ <span className="text-gold-gradient">ಆಟಗಾರರ ಪಟ್ಟಿ</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            ಆಟಗಾರರ ಗೌಪ್ಯತೆಗಾಗಿ ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ಪಾವತಿ ವಿವರಗಳನ್ನು ಸಾರ್ವಜನಿಕವಾಗಿ ಮರೆಮಾಡಲಾಗಿದೆ.
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
          {[
            { label: 'ಒಟ್ಟು ಆಟಗಾರರು', value: stats.total, color: 'text-amber-300' },
            { label: 'ದೃಢೀಕೃತ ಆಟಗಾರರು', value: stats.approvedCount, color: 'text-emerald-300' },
            { label: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ', value: stats.pendingCount, color: 'text-blue-300' },
          ].map((item) => (
            <div key={item.label} className="glass-panel rounded-2xl p-4 sm:p-5 text-center">
              <div className={`font-display text-3xl sm:text-4xl font-extrabold ${item.color}`}>
                {item.value}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-300 mt-1">
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 mb-7 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ಹೆಸರು, ಊರು ಅಥವಾ ನೋಂದಣಿ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 outline-none text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            aria-label="ಆಟದ ಸ್ಥಾನ ಫಿಲ್ಟರ್"
            className="px-4 py-2.5 rounded-xl bg-[#040e29] border border-white/15 focus:border-amber-400 outline-none text-sm text-white"
          >
            <option value="ಎಲ್ಲಾ">ಎಲ್ಲಾ ಆಟದ ಸ್ಥಾನಗಳು</option>
            {PLAYING_POSITIONS.map((pos) => (
              <option key={pos.value} value={pos.value}>
                {pos.value}
              </option>
            ))}
          </select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="glass-panel rounded-3xl p-12 text-center text-slate-300">
            ಆಟಗಾರರ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 sm:p-14 text-center">
            <Users className="w-12 h-12 text-amber-300/60 mx-auto mb-3" />
            <h3 className="text-lg font-extrabold text-white mb-1.5">
              {players.length === 0
                ? 'ಇನ್ನೂ ಯಾವುದೇ ಆಟಗಾರರು ನೋಂದಾಯಿಸಿಕೊಂಡಿಲ್ಲ'
                : 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಆಟಗಾರರು ಕಂಡುಬಂದಿಲ್ಲ'}
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              {players.length === 0
                ? 'ಮೊದಲ ಆಟಗಾರರಾಗಿ ಈಗಲೇ ನಿಮ್ಮ ಹೆಸರನ್ನು ನೋಂದಾಯಿಸಿ!'
                : 'ಬೇರೆ ಹೆಸರು ಅಥವಾ ಫಿಲ್ಟರ್ ಬಳಸಿ ನೋಡಿ.'}
            </p>
            {players.length === 0 && (
              <a
                href="#register"
                className="btn-gold inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold"
              >
                <UserPlus className="w-4 h-4" />
                <span>ಮೊದಲು ನೋಂದಾಯಿಸಿ</span>
              </a>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filtered.map((player) => {
              const st = STATUS_META[player.status] || STATUS_META.pending
              return (
                <div
                  key={player.id}
                  className="glass-panel rounded-2xl p-4 hover:border-amber-400/40 transition-all hover:-translate-y-1 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-extrabold text-xs">
                      {player.reg_code}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.className}`}>
                      {st.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 mb-3.5">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-400/45 bg-blue-950 flex items-center justify-center shrink-0">
                      {player.photo_url ? (
                        <img
                          src={player.photo_url}
                          alt={player.full_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-display text-2xl font-extrabold text-amber-300">
                          {String(player.full_name || 'ಆ').charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-white truncate">
                        {player.full_name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-slate-300 mt-0.5">
                        <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                        <span className="truncate">{player.village}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        ವಯಸ್ಸು: {player.age}
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-white/10 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                      <Volleyball className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">{player.position}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-blue-200/85 truncate">
                      {player.category}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
