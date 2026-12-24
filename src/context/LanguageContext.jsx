import { createContext, useContext, useEffect, useState } from 'react'

const LANG_STORAGE_KEY = 'khecharahuta_trophy_lang'

const LanguageContext = createContext({
  lang: 'kn',
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  tr: (kn) => kn,
})

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY)
      return saved === 'en' ? 'en' : 'kn'
    } catch {
      return 'kn'
    }
  })

  const setLang = (next) => {
    const valid = next === 'en' ? 'en' : 'kn'
    setLangState(valid)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, valid)
    } catch {
      // ignore storage errors
    }
  }

  const toggleLang = () => setLang(lang === 'kn' ? 'en' : 'kn')

  useEffect(() => {
    document.documentElement.lang = lang
    document.title =
      lang === 'en'
        ? 'Khecharahuta Trophy 2027 | Billadi Friends Billadi Volleyball Tournament'
        : 'ಖೇಚರಾಹುತ ಟ್ರೋಫಿ 2027 | ಬಿಲ್ಲಾಡಿ ಫ್ರೆಂಡ್ಸ್ ಬಿಲ್ಲಾಡಿ ವಾಲಿಬಾಲ್ ಪಂದ್ಯಾಟ'
  }, [lang])

  const tr = (kn, en) => (lang === 'en' ? en : kn)

  return (
    <LanguageContext.Provider value={{ lang, isEn: lang === 'en', setLang, toggleLang, tr }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}
